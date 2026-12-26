import { existsSync, mkdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { fileURLToPath } from "node:url";
import { DECANT_ML, listingKey, stockKey } from "./sizes.js";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const envPath = path.join(root, ".env");
if (existsSync(envPath)) {
  for (const line of readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    if (!(key in process.env)) process.env[key] = trimmed.slice(eq + 1).trim();
  }
}
const dataDir = path.join(root, "data");
mkdirSync(dataDir, { recursive: true });

const dbPath = process.env.RAHZAR_DB_PATH || path.join(dataDir, "rahzar.db");
export const db = new DatabaseSync(dbPath);

db.exec(`
  PRAGMA foreign_keys = ON;
  CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY,
    reference TEXT NOT NULL UNIQUE,
    created_at TEXT NOT NULL,
    status TEXT NOT NULL,
    full_name TEXT NOT NULL,
    mobile TEXT NOT NULL,
    whatsapp TEXT NOT NULL,
    address TEXT NOT NULL,
    city TEXT NOT NULL,
    notes TEXT NOT NULL DEFAULT '',
    admin_note TEXT NOT NULL DEFAULT '',
    subtotal INTEGER NOT NULL,
    delivery INTEGER NOT NULL,
    total INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS order_items (
    id INTEGER PRIMARY KEY,
    order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    product_id TEXT NOT NULL,
    slug TEXT NOT NULL,
    name TEXT NOT NULL,
    brand TEXT NOT NULL,
    size TEXT NOT NULL,
    quantity INTEGER NOT NULL,
    unit_price INTEGER NOT NULL,
    line_total INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS products (
    id TEXT PRIMARY KEY,
    brand TEXT NOT NULL,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    description TEXT NOT NULL,
    active INTEGER NOT NULL DEFAULT 1,
    price_2 INTEGER NOT NULL,
    price_5 INTEGER NOT NULL,
    price_10 INTEGER NOT NULL,
    price_15 INTEGER NOT NULL,
    price_100 INTEGER NOT NULL DEFAULT 0,
    stock_2 INTEGER NOT NULL DEFAULT 0,
    stock_5 INTEGER NOT NULL DEFAULT 0,
    stock_10 INTEGER NOT NULL DEFAULT 0,
    stock_15 INTEGER NOT NULL DEFAULT 0,
    stock_100 INTEGER NOT NULL DEFAULT 0
  );
  CREATE TABLE IF NOT EXISTS sessions (
    token TEXT PRIMARY KEY,
    created_at TEXT NOT NULL,
    expires_at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS customers (
    id INTEGER PRIMARY KEY,
    full_name TEXT NOT NULL,
    mobile TEXT NOT NULL UNIQUE,
    whatsapp TEXT NOT NULL DEFAULT '',
    address TEXT NOT NULL DEFAULT '',
    city TEXT NOT NULL DEFAULT '',
    notes TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS shop_settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS feedback_invites (
    token TEXT PRIMARY KEY,
    product_id TEXT NOT NULL,
    order_id INTEGER REFERENCES orders(id) ON DELETE SET NULL,
    order_reference TEXT,
    customer_name TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL,
    used_at TEXT
  );
  CREATE TABLE IF NOT EXISTS product_feedback (
    id INTEGER PRIMARY KEY,
    invite_token TEXT UNIQUE,
    product_id TEXT NOT NULL,
    order_reference TEXT NOT NULL DEFAULT '',
    author_name TEXT NOT NULL,
    rating INTEGER NOT NULL,
    body TEXT NOT NULL,
    is_public INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );
`);

function ensureProductColumn(name, definition) {
  const columns = db.prepare("PRAGMA table_info(products)").all();
  if (columns.some((column) => column.name === name)) return;
  db.exec(`ALTER TABLE products ADD COLUMN ${name} ${definition}`);
}

ensureProductColumn("price_100", "INTEGER NOT NULL DEFAULT 0");
ensureProductColumn("stock_100", "INTEGER NOT NULL DEFAULT 0");

function ensureOrderColumn(name, definition) {
  const columns = db.prepare("PRAGMA table_info(orders)").all();
  if (columns.some((column) => column.name === name)) return;
  db.exec(`ALTER TABLE orders ADD COLUMN ${name} ${definition}`);
}

ensureOrderColumn("inventory_applied", "INTEGER NOT NULL DEFAULT 0");

for (const ml of DECANT_ML) {
  ensureProductColumn(listingKey(ml), "INTEGER NOT NULL DEFAULT 0");
}
for (const row of db.prepare("SELECT * FROM products").all()) {
  for (const ml of DECANT_ML) {
    const stock = Math.max(0, Math.round(Number(row[stockKey(ml)]) || 0));
    const listing = Math.max(0, Math.round(Number(row[listingKey(ml)]) || 0));
    const nextListing = Math.max(listing, stock);
    if (nextListing !== listing) {
      db.prepare(`UPDATE products SET ${listingKey(ml)} = ? WHERE id = ?`).run(nextListing, row.id);
    }
  }
}

function ensureFeedbackColumn(name, definition) {
  const columns = db.prepare("PRAGMA table_info(product_feedback)").all();
  if (columns.some((column) => column.name === name)) return;
  db.exec(`ALTER TABLE product_feedback ADD COLUMN ${name} ${definition}`);
}

ensureFeedbackColumn("author_city", "TEXT NOT NULL DEFAULT ''");

const productCount = db.prepare("SELECT COUNT(*) AS count FROM products").get();
if (productCount.count === 0) {
  const catalogPath = path.join(root, "..", "Frontend", "data", "rahzar-products.json");
  const catalog = JSON.parse(readFileSync(catalogPath, "utf8"));
  const insert = db.prepare(`
    INSERT INTO products (
      id, brand, name, category, description, active,
      price_2, price_5, price_10, price_15, price_100,
      stock_2, stock_5, stock_10, stock_15, stock_100
    ) VALUES (?, ?, ?, ?, ?, 1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const product of catalog.products) {
    const price = (ml) => product.sizes.find((size) => size.ml === ml)?.pricePKR ?? 0;
    const stock = (ml) => product.sizes.find((size) => size.ml === ml)?.stock ?? 0;
    insert.run(
      product.id,
      product.brand,
      product.name,
      product.audience || product.category,
      product.description || product.authenticity || "",
      price(2),
      price(5),
      price(10),
      price(15),
      price(100),
      stock(2),
      stock(5),
      stock(10),
      stock(15),
      stock(100),
    );
  }
}
