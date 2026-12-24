import { createHash, randomBytes, randomInt, scryptSync, timingSafeEqual } from "node:crypto";
import { db } from "./db.js";
import { getGmailCredentials, sendAdminLoginOtp } from "./mail.js";

const COOKIE = "rahzar_admin";
export const PENDING_COOKIE = "rahzar_login_pending";

db.exec(`
  CREATE TABLE IF NOT EXISTS admin (
    id INTEGER PRIMARY KEY,
    password_hash TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS admin_login_pending (
    token TEXT PRIMARY KEY,
    otp_hash TEXT NOT NULL,
    attempts INTEGER NOT NULL DEFAULT 0,
    expires_at TEXT NOT NULL,
    created_at TEXT NOT NULL
  );
`);

function hashPassword(password, salt = randomBytes(16).toString("hex")) {
  const hash = scryptSync(password, salt, 32).toString("hex");
  return `${salt}:${hash}`;
}

function passwordsMatch(password, stored) {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const next = scryptSync(password, salt, 32);
  const current = Buffer.from(hash, "hex");
  if (next.length !== current.length) return false;
  return timingSafeEqual(next, current);
}

function hashOtp(code) {
  const secret = process.env.SESSION_SECRET || "rahzar-otp";
  return createHash("sha256").update(`${secret}:${code}`).digest("hex");
}

function cleanupExpiredPending() {
  db.prepare("DELETE FROM admin_login_pending WHERE expires_at < ?").run(new Date().toISOString());
}

const existing = db.prepare("SELECT id FROM admin LIMIT 1").get();
if (!existing) {
  const password = process.env.ADMIN_PASSWORD;
  if (!password) {
    throw new Error("Set ADMIN_PASSWORD in Backend/.env before starting the admin.");
  }
  db.prepare("INSERT INTO admin (password_hash) VALUES (?)").run(hashPassword(password));
}

export function verifyAdminPassword(password) {
  const admin = db.prepare("SELECT password_hash FROM admin LIMIT 1").get();
  return Boolean(admin && passwordsMatch(password, admin.password_hash));
}

function createSession() {
  const token = randomBytes(32).toString("hex");
  const created = new Date();
  const expires = new Date(created.getTime() + 1000 * 60 * 60 * 24 * 7);
  db.prepare("INSERT INTO sessions (token, created_at, expires_at) VALUES (?, ?, ?)").run(
    token,
    created.toISOString(),
    expires.toISOString(),
  );
  return { token, expires };
}

export async function startAdminOtpLogin(password) {
  if (!verifyAdminPassword(password)) return null;

  if (process.env.ADMIN_OTP_DISABLED === "1") {
    return { session: createSession(), skipOtp: true };
  }

  if (!getGmailCredentials()) {
    return { error: "mail_config" };
  }

  cleanupExpiredPending();
  const code = String(randomInt(100000, 1000000));
  const pendingToken = randomBytes(24).toString("hex");
  const createdAt = new Date();
  const expiresAt = new Date(createdAt.getTime() + 10 * 60 * 1000);

  db.prepare(
    `INSERT INTO admin_login_pending (token, otp_hash, attempts, expires_at, created_at)
     VALUES (?, ?, 0, ?, ?)`,
  ).run(pendingToken, hashOtp(code), expiresAt.toISOString(), createdAt.toISOString());

  const mailed = await sendAdminLoginOtp(code);
  if (mailed.error) {
    db.prepare("DELETE FROM admin_login_pending WHERE token = ?").run(pendingToken);
    return { error: mailed.error };
  }

  return { pendingToken, expires: expiresAt };
}

export function completeAdminOtpLogin(pendingToken, otpCode) {
  cleanupExpiredPending();
  const token = String(pendingToken || "").trim();
  const code = String(otpCode || "").trim();
  if (!token || !/^\d{6}$/.test(code)) return { error: "invalid" };

  const row = db.prepare("SELECT * FROM admin_login_pending WHERE token = ?").get(token);
  if (!row) return { error: "expired" };
  if (new Date(row.expires_at).getTime() < Date.now()) {
    db.prepare("DELETE FROM admin_login_pending WHERE token = ?").run(token);
    return { error: "expired" };
  }

  const attempts = Number(row.attempts || 0) + 1;
  if (hashOtp(code) !== row.otp_hash) {
    if (attempts >= 5) {
      db.prepare("DELETE FROM admin_login_pending WHERE token = ?").run(token);
      return { error: "locked" };
    }
    db.prepare("UPDATE admin_login_pending SET attempts = ? WHERE token = ?").run(attempts, token);
    return { error: "wrong" };
  }

  db.prepare("DELETE FROM admin_login_pending WHERE token = ?").run(token);
  return { session: createSession() };
}

/** @deprecated Use OTP flow */
export function login(password) {
  if (!verifyAdminPassword(password)) return null;
  return createSession();
}

export function logout(token) {
  if (!token) return;
  db.prepare("DELETE FROM sessions WHERE token = ?").run(token);
}

export function readSession(request) {
  const header = request.headers.cookie || "";
  const token = header
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${COOKIE}=`))
    ?.slice(COOKIE.length + 1);
  if (!token) return null;
  const session = db.prepare("SELECT token, expires_at FROM sessions WHERE token = ?").get(token);
  if (!session) return null;
  if (new Date(session.expires_at).getTime() < Date.now()) {
    logout(token);
    return null;
  }
  return token;
}

export function readPendingLogin(request) {
  const header = request.headers.cookie || "";
  const token = header
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${PENDING_COOKIE}=`))
    ?.slice(PENDING_COOKIE.length + 1);
  return token || null;
}

export function sessionCookie(token, expires) {
  const parts = [
    `${COOKIE}=${token}`,
    "HttpOnly",
    "Path=/",
    "SameSite=Lax",
    `Expires=${expires.toUTCString()}`,
  ];
  return parts.join("; ");
}

export function pendingCookie(token, expires) {
  const parts = [
    `${PENDING_COOKIE}=${token}`,
    "HttpOnly",
    "Path=/admin",
    "SameSite=Lax",
    `Expires=${expires.toUTCString()}`,
  ];
  return parts.join("; ");
}

export function clearCookie() {
  return `${COOKIE}=; HttpOnly; Path=/; SameSite=Lax; Max-Age=0`;
}

export function clearPendingCookie() {
  return `${PENDING_COOKIE}=; HttpOnly; Path=/admin; SameSite=Lax; Max-Age=0`;
}

export { COOKIE };