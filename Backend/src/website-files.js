import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { db } from "./db.js";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const catalogFiles = [
  path.join(root, "Frontend", "data", "rahzar-products.json"),
  path.join(root, "..", "Products", "rahzar-products.json"),
].filter((file) => existsSync(file));
const businessFile = path.join(root, "Frontend", "config", "business.json");

function writeJson(file, value) {
  writeFileSync(file, `${JSON.stringify(value, null, 2)}\n`);
}

function audienceToCategory(audience) {
  if (audience === "Men") return "men";
  if (audience === "Women") return "women";
  return "unisex";
}

function rowToCatalogProduct(row, existing) {
  const audience = row.category;
  const base = existing ?? {};
  const sizes = [2, 5, 10, 15].map((ml) => ({
    ml,
    pricePKR: row[`price_${ml}`],
    stock: row[`stock_${ml}`],
  }));
  const totalStock = row.stock_2 + row.stock_5 + row.stock_10 + row.stock_15;
  return {
    id: row.id,
    name: row.name,
    brand: row.brand,
    category: audienceToCategory(audience),
    audience,
    description: row.description || base.description || null,
    fragranceNotes: base.fragranceNotes ?? null,
    sizes,
    totalStock,
    bottleVolumeMl: base.bottleVolumeMl ?? 100,
    authenticity:
      base.authenticity ?? "Decanted from sealed original branded perfume",
    currency: base.currency ?? "PKR",
    isActive: Boolean(row.active),
  };
}

export function publishCatalogue() {
  const rows = db.prepare("SELECT * FROM products ORDER BY name").all();
  for (const file of catalogFiles) {
    const catalog = JSON.parse(readFileSync(file, "utf8"));
    const existingById = new Map(catalog.products.map((product) => [product.id, product]));
    catalog.products = rows.map((row) => rowToCatalogProduct(row, existingById.get(row.id)));
    writeJson(file, catalog);
  }
}

export function readBusiness() {
  return JSON.parse(readFileSync(businessFile, "utf8"));
}

export function writeBusiness(input) {
  const current = readBusiness();
  current.whatsappNumber = String(input.whatsappNumber || "").trim();
  current.instagram = String(input.instagram || "").trim();
  current.facebook = String(input.facebook || "").trim();
  current.tiktok = String(input.tiktok || "").trim();
  current.bank = {
    name: String(input.bankName || "").trim(),
    accountTitle: String(input.accountTitle || "").trim(),
    accountNumber: String(input.accountNumber || "").trim(),
    iban: String(input.iban || "").trim(),
  };
  writeJson(businessFile, current);
  return current;
}
