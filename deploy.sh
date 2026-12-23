#!/usr/bin/env bash
# Deploy RAHZAR on an Ubuntu or Debian droplet.
# After you push new code, on the server run:
#   sudo bash /root/RAHZAR/deploy.sh
#
# This pulls the latest code, builds the frontend, deletes the old build,
# restarts the API, and reloads nginx.
#
# DNS: point rahzarperfumes.pk and www.rahzarperfumes.pk at this droplet before
# the certificate step.
#
# For routine updates after the first deploy, this same command is enough.
# If you need to skip the git pull:
#   GIT_PULL=0 sudo -E bash deploy.sh
# If the VPS cannot finish the build, run `npm run build` on your PC, upload
# Frontend/out to the server, then:
#   SKIP_BUILD=1 SKIP_APT=1 SKIP_CERTBOT=1 sudo -E bash deploy.sh

set -euo pipefail

DOMAIN="rahzarperfumes.pk"
WWW="www.${DOMAIN}"
EMAIL="${CERTBOT_EMAIL:-admin@${DOMAIN}}"
APP_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
API_PORT="4000"
SERVICE="rahzar-admin"
NGINX_SITE="/etc/nginx/sites-available/rahzar"
BUILD_PAUSED_SERVICES=0

if [[ "${EUID}" -ne 0 ]]; then
  echo "Run this as root: sudo bash deploy.sh"
  exit 1
fi

if ! command -v apt-get >/dev/null 2>&1; then
  echo "This script supports Ubuntu and Debian (apt)."
  exit 1
fi

if [[ ! -f "${APP_DIR}/Frontend/package.json" || ! -f "${APP_DIR}/Backend/package.json" ]]; then
  echo "Frontend and Backend were not found next to deploy.sh."
  exit 1
fi

export DEBIAN_FRONTEND=noninteractive
export NODE_OPTIONS="${NODE_OPTIONS:---max-old-space-size=512}"
export NEXT_TELEMETRY_DISABLED=1
export UV_THREADPOOL_SIZE=2
export NPM_CONFIG_UPDATE_NOTIFIER=false
export NPM_CONFIG_FUND=false
export NPM_CONFIG_AUDIT=false
export NPM_CONFIG_MAXSOCKETS=2

APT_OPTS=(
  -o "Dpkg::Options::=--force-confdef"
  -o "Dpkg::Options::=--force-confold"
  -o "Acquire::ForceIPv4=true"
)

log() {
  echo "[deploy $(date +%H:%M:%S)] $*"
}

# Pull first, then re-run this file so a newer deploy.sh is the one that builds.
if [[ "${GIT_PULL:-1}" == "1" && "${DEPLOY_PULLED:-}" != "1" && -d "${APP_DIR}/.git" ]]; then
  log "Pulling latest code..."
  stashed=0
  if ! git -C "${APP_DIR}" diff --quiet -- Frontend/config/business.json \
    || ! git -C "${APP_DIR}" diff --cached --quiet -- Frontend/config/business.json; then
    git -C "${APP_DIR}" stash push -m "deploy business.json" -- Frontend/config/business.json
    stashed=1
  fi
  git -C "${APP_DIR}" fetch origin
  git -C "${APP_DIR}" pull --ff-only
  if [[ "${stashed}" -eq 1 ]]; then
    git -C "${APP_DIR}" stash pop || true
  fi
  export DEPLOY_PULLED=1
  exec bash "${APP_DIR}/deploy.sh" "$@"
fi

swap_mib() {
  awk '/SwapTotal:/ { print int($2 / 1024) }' /proc/meminfo
}

ensure_swap() {
  if [[ "${SKIP_SWAP:-}" == "1" ]]; then
    return
  fi
  local current
  current="$(swap_mib)"
  if [[ "${current:-0}" -ge 1024 ]]; then
    log "Swap is ${current} MiB — OK for building."
    return
  fi

  log "1 GB RAM is not enough alone for Next.js build. Adding 2G swap file..."
  if [[ ! -f /swapfile ]]; then
    if ! fallocate -l 2G /swapfile 2>/dev/null; then
      dd if=/dev/zero of=/swapfile bs=1M count=2048 status=progress
    fi
    chmod 600 /swapfile
    mkswap /swapfile
  fi
  swapon /swapfile 2>/dev/null || true
  if ! grep -q '^/swapfile ' /etc/fstab 2>/dev/null; then
    echo '/swapfile none swap sw 0 0' >> /etc/fstab
  fi
  log "Swap enabled: $(swap_mib) MiB total."
}

free_memory_for_build() {
  log "Stopping ${SERVICE} and nginx briefly to free RAM for the build..."
  systemctl stop "${SERVICE}" 2>/dev/null || true
  systemctl stop nginx 2>/dev/null || true
  BUILD_PAUSED_SERVICES=1
}

resume_web_services() {
  if [[ "${BUILD_PAUSED_SERVICES}" -eq 0 ]]; then
    return
  fi
  systemctl start "${SERVICE}" 2>/dev/null || true
  systemctl start nginx 2>/dev/null || true
  BUILD_PAUSED_SERVICES=0
}

on_exit() {
  resume_web_services
}
trap on_exit EXIT

wait_for_apt_lock() {
  local waited=0
  while fuser /var/lib/dpkg/lock-frontend >/dev/null 2>&1 \
    || fuser /var/lib/apt/lists/lock >/dev/null 2>&1; do
    if (( waited >= 300 )); then
      echo "apt stayed locked for 5 minutes. On the server run:"
      echo "  sudo dpkg --configure -a"
      echo "  sudo apt-get -f install -y"
      exit 1
    fi
    log "Waiting for another apt process (${waited}s)..."
    sleep 5
    waited=$((waited + 5))
  done
}

need_apt_pkg() {
  dpkg -s "$1" >/dev/null 2>&1
}

ensure_system_packages() {
  if [[ "${SKIP_APT:-}" == "1" ]]; then
    log "SKIP_APT=1 — not running apt."
    return
  fi

  local missing=()
  for pkg in nginx certbot python3-certbot-nginx curl ca-certificates openssl git; do
    need_apt_pkg "$pkg" || missing+=("$pkg")
  done

  local need_node=0
  if ! command -v node >/dev/null 2>&1 \
    || ! node -e "process.exit(Number(process.versions.node.split('.')[0]) >= 22 ? 0 : 1)"; then
    need_node=1
  fi

  if [[ ${#missing[@]} -eq 0 && need_node -eq 0 ]]; then
    log "nginx, certbot, and Node.js already installed — skipping apt update."
    return
  fi

  log "Installing system packages (apt can sit quiet for 1–3 minutes on a 1 GB droplet)..."
  wait_for_apt_lock
  if ! timeout 600 apt-get "${APT_OPTS[@]}" update; then
    echo "apt-get update failed or timed out after 10 minutes."
    exit 1
  fi

  if [[ ${#missing[@]} -gt 0 ]]; then
    wait_for_apt_lock
    apt-get "${APT_OPTS[@]}" install -y "${missing[@]}"
  fi

  if [[ "$need_node" -eq 1 ]]; then
    log "Installing Node.js 22..."
    wait_for_apt_lock
    curl -fsSL https://deb.nodesource.com/setup_22.x | bash -
    wait_for_apt_lock
    apt-get "${APT_OPTS[@]}" install -y nodejs
  fi
}

ensure_system_packages
ensure_swap

NODE_BIN="$(command -v node)"
SQLITE_FLAG=""
if ! "${NODE_BIN}" --input-type=module -e "import 'node:sqlite'" >/dev/null 2>&1; then
  if "${NODE_BIN}" --experimental-sqlite --input-type=module -e "import 'node:sqlite'" >/dev/null 2>&1; then
    SQLITE_FLAG="--experimental-sqlite"
  else
    echo "This Node.js build cannot open SQLite. Install Node.js 22 or newer."
    exit 1
  fi
fi

if ! id rahzar >/dev/null 2>&1; then
  useradd --system --home "${APP_DIR}" --shell /usr/sbin/nologin rahzar
fi

ENV_FILE="${APP_DIR}/Backend/.env"
if [[ ! -f "${ENV_FILE}" ]]; then
  ADMIN_PASSWORD="$(openssl rand -base64 18 | tr -d '/+=' | cut -c1-20)"
  cat > "${ENV_FILE}" <<EOF
PORT=${API_PORT}
HOST=127.0.0.1
SESSION_SECRET=$(openssl rand -hex 32)
ADMIN_PASSWORD=${ADMIN_PASSWORD}
DELIVERY_CHARGE=400
EOF
  chmod 600 "${ENV_FILE}"
  echo "Created Backend/.env"
  echo "Admin password (save this): ${ADMIN_PASSWORD}"
else
  grep -q '^HOST=' "${ENV_FILE}" || echo "HOST=127.0.0.1" >> "${ENV_FILE}"
  grep -q '^PORT=' "${ENV_FILE}" || echo "PORT=${API_PORT}" >> "${ENV_FILE}"
  chmod 600 "${ENV_FILE}"
fi

log "Pointing the shop at https://${DOMAIN} ..."
"${NODE_BIN}" --input-type=module -e "
import { readFileSync, writeFileSync } from 'node:fs';
const file = process.argv[1];
const business = JSON.parse(readFileSync(file, 'utf8'));
business.orderApiUrl = 'https://${DOMAIN}';
writeFileSync(file, JSON.stringify(business, null, 2) + '\n');
" "${APP_DIR}/Frontend/config/business.json"

FRONTEND="${APP_DIR}/Frontend"
LIVE_OUT="${FRONTEND}/out"
PREVIOUS_OUT="${FRONTEND}/out.previous"

restore_previous_build() {
  if [[ -d "${PREVIOUS_OUT}" ]]; then
    log "Build failed. Putting the previous frontend back online..."
    rm -rf "${LIVE_OUT}"
    mv "${PREVIOUS_OUT}" "${LIVE_OUT}"
  fi
}

if [[ "${SKIP_BUILD:-}" == "1" ]]; then
  if [[ ! -f "${LIVE_OUT}/index.html" ]]; then
    echo "SKIP_BUILD=1 but Frontend/out/index.html is missing. Build on your PC or unset SKIP_BUILD."
    exit 1
  fi
  log "SKIP_BUILD=1 — using existing Frontend/out (uploaded or from a previous build)."
else
  free_memory_for_build
  log "Installing frontend dependencies (slow on 1 GB; CPU/RAM near 100% is expected)..."
  cd "${FRONTEND}"
  if [[ -f package-lock.json ]]; then npm ci --prefer-offline --no-audit --no-fund; else npm install; fi

  rm -rf "${PREVIOUS_OUT}" "${FRONTEND}/.next"
  if [[ -d "${LIVE_OUT}" ]]; then
    log "Setting the current frontend aside..."
    mv "${LIVE_OUT}" "${PREVIOUS_OUT}"
  fi

  log "Building the shop (10-20 minutes on a small droplet with swap — not frozen)..."
  if ! npm run build; then
    restore_previous_build
    exit 1
  fi
  if [[ ! -f "${LIVE_OUT}/index.html" ]]; then
    echo "Frontend build finished without Frontend/out/index.html."
    restore_previous_build
    exit 1
  fi

  log "Deleting the old frontend build..."
  rm -rf "${PREVIOUS_OUT}" "${FRONTEND}/.next"
  resume_web_services
fi

log "Installing admin dependencies..."
cd "${APP_DIR}/Backend"
if [[ -f package-lock.json ]]; then npm ci --omit=dev --prefer-offline --no-audit --no-fund; else npm install --omit=dev; fi
mkdir -p data

chown -R rahzar:rahzar "${APP_DIR}/Backend" "${APP_DIR}/Frontend/data" "${APP_DIR}/Frontend/config"
if [[ -d "${APP_DIR}/../Products" ]]; then
  chown -R rahzar:rahzar "${APP_DIR}/../Products"
fi

# Nginx must be able to walk to the static files without reading the API files.
dir="${APP_DIR}"
while [[ "${dir}" != "/" ]]; do
  chmod o+x "${dir}"
  dir="$(dirname "${dir}")"
done
chmod -R a+rX "${APP_DIR}/Frontend/out"
chmod 750 "${APP_DIR}/Backend"
chmod 600 "${ENV_FILE}"

cat > "/etc/systemd/system/${SERVICE}.service" <<EOF
[Unit]
Description=RAHZAR order API and admin
After=network.target

[Service]
Type=simple
User=rahzar
Group=rahzar
WorkingDirectory=${APP_DIR}/Backend
EnvironmentFile=${ENV_FILE}
ExecStart=${NODE_BIN} ${SQLITE_FLAG} src/server.js
Restart=on-failure
RestartSec=3
NoNewPrivileges=true

[Install]
WantedBy=multi-user.target
EOF

log "Restarting ${SERVICE}..."
systemctl daemon-reload
systemctl enable "${SERVICE}"
systemctl restart "${SERVICE}"

write_nginx() {
  local cert_dir="/etc/letsencrypt/live/${DOMAIN}"
  if [[ -f "${cert_dir}/fullchain.pem" ]]; then
    cat > "${NGINX_SITE}" <<EOF
server {
    listen 80;
    listen [::]:80;
    server_name ${DOMAIN} ${WWW};
    return 301 https://${DOMAIN}\$request_uri;
}

server {
    listen 443 ssl;
    listen [::]:443 ssl;
    server_name ${WWW};
    ssl_certificate ${cert_dir}/fullchain.pem;
    ssl_certificate_key ${cert_dir}/privkey.pem;
    return 301 https://${DOMAIN}\$request_uri;
}

server {
    listen 443 ssl;
    listen [::]:443 ssl;
    server_name ${DOMAIN};

    ssl_certificate ${cert_dir}/fullchain.pem;
    ssl_certificate_key ${cert_dir}/privkey.pem;
    include /etc/letsencrypt/options-ssl-nginx.conf;
    ssl_dhparam /etc/letsencrypt/ssl-dhparams.pem;

    root ${APP_DIR}/Frontend/out;
    index index.html;
    client_max_body_size 1m;

    gzip on;
    gzip_types text/css application/javascript application/json image/svg+xml;

    location /api/ {
        proxy_pass http://127.0.0.1:${API_PORT};
        proxy_http_version 1.1;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
    }

    location /admin {
        proxy_pass http://127.0.0.1:${API_PORT};
        proxy_http_version 1.1;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
    }

    location / {
        try_files \$uri \$uri.html \$uri/ =404;
    }
}
EOF
  else
    cat > "${NGINX_SITE}" <<EOF
server {
    listen 80;
    listen [::]:80;
    server_name ${DOMAIN} ${WWW};

    root ${APP_DIR}/Frontend/out;
    index index.html;
    client_max_body_size 1m;

    location /api/ {
        proxy_pass http://127.0.0.1:${API_PORT};
        proxy_http_version 1.1;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
    }

    location /admin {
        proxy_pass http://127.0.0.1:${API_PORT};
        proxy_http_version 1.1;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
    }

    location / {
        try_files \$uri \$uri.html \$uri/ =404;
    }
}
EOF
  fi
}

log "Writing nginx config..."
write_nginx
ln -sfn "${NGINX_SITE}" /etc/nginx/sites-enabled/rahzar
rm -f /etc/nginx/sites-enabled/default
nginx -t
systemctl enable nginx
systemctl reload nginx

if [[ ! -f "/etc/letsencrypt/live/${DOMAIN}/fullchain.pem" && "${SKIP_CERTBOT:-}" != "1" ]]; then
  log "Requesting HTTPS certificate (needs DNS pointing here)..."
  if certbot --nginx \
    --non-interactive \
    --agree-tos \
    --email "${EMAIL}" \
    --redirect \
    -d "${DOMAIN}" \
    -d "${WWW}"; then
    write_nginx
    nginx -t
    systemctl reload nginx
  else
    echo "Certificate was not issued. Point ${DOMAIN} and ${WWW} at this server, then run: sudo bash deploy.sh"
  fi
fi

if command -v ufw >/dev/null 2>&1 && [[ "${SKIP_UFW:-}" != "1" ]]; then
  ufw allow OpenSSH
  ufw allow 80/tcp
  ufw allow 443/tcp
  ufw --force enable
fi

echo
echo "Shop:  https://${DOMAIN}"
echo "Admin: https://${DOMAIN}/admin"
echo "Orders stay off until acceptingOrders is true in Frontend/config/business.json, then run this script again."