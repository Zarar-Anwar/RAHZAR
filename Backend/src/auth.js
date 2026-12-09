import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { db } from "./db.js";

const COOKIE = "rahzar_admin";

db.exec(`
  CREATE TABLE IF NOT EXISTS admin (
    id INTEGER PRIMARY KEY,
    password_hash TEXT NOT NULL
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

const existing = db.prepare("SELECT id FROM admin LIMIT 1").get();
if (!existing) {
  const password = process.env.ADMIN_PASSWORD;
  if (!password) {
    throw new Error("Set ADMIN_PASSWORD in Backend/.env before starting the admin.");
  }
  db.prepare("INSERT INTO admin (password_hash) VALUES (?)").run(hashPassword(password));
}

export function login(password) {
  const admin = db.prepare("SELECT password_hash FROM admin LIMIT 1").get();
  if (!admin || !passwordsMatch(password, admin.password_hash)) return null;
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

export function clearCookie() {
  return `${COOKIE}=; HttpOnly; Path=/; SameSite=Lax; Max-Age=0`;
}

export { COOKIE };
