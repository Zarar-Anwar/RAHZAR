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

export function publishCatalogue() {
  const rows = db.prepare("SELECT * FROM products").all();
  for (const file of catalogFiles) {
    const catalog = JSON.parse(readFileSync(file, "utf8"));
    for (const product of catalog.products) {
      const row = rows.find((item) => item.id === product.id);
      if (!row) continue;
      product.isActive = Boolean(row.active);
      product.totalStock = row.stock_2 + row.stock_5 + row.stock_10 + row.stock_15;
      for (const size of product.sizes) {
        const price = row[`price_${size.ml}`];
        const stock = row[`stock_${size.ml}`];
        if (price !== undefined) size.pricePKR = price;
        if (stock !== undefined) size.stock = stock;
      }
    }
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
