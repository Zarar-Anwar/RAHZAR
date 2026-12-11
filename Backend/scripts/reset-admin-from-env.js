/**
 * Set the admin login password from Backend/.env (ADMIN_PASSWORD).
 * Run on the server: node scripts/reset-admin-from-env.js
 */
import { randomBytes, scryptSync } from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { db } from "../src/db.js";

const password = process.env.ADMIN_PASSWORD;
if (!password) {
  console.error("ADMIN_PASSWORD is missing in Backend/.env");
  process.exit(1);
}

function hashPassword(value, salt = randomBytes(16).toString("hex")) {
  const hash = scryptSync(value, salt, 32).toString("hex");
  return `${salt}:${hash}`;
}

db.exec("DELETE FROM sessions;");
db.prepare("DELETE FROM admin").run();
db.prepare("INSERT INTO admin (password_hash) VALUES (?)").run(hashPassword(password));

console.log(`Admin password reset from ${path.join(path.dirname(fileURLToPath(import.meta.url)), "..", ".env")}`);
console.log("Restart the service: sudo systemctl restart rahzar-admin");