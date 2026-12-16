import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { db } from "./db.js";
import { DECANT_ML, priceKey, stockKey } from "./sizes.js";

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
  const sizes = DECANT_ML.map((ml) => ({
    ml,
    pricePKR: row[priceKey(ml)],
    stock: row[stockKey(ml)],
  }));
  const totalStock = DECANT_ML.reduce((sum, ml) => sum + row[stockKey(ml)], 0);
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

function deliveryFromCatalogJson() {
  const path = catalogFiles[0];
  if (!path) return null;
  try {
    const catalog = JSON.parse(readFileSync(path, "utf8"));
    const charge = Number(catalog?.delivery?.chargePKR);
    if (Number.isFinite(charge) && charge >= 0) return Math.round(charge);
  } catch {
    // ignore
  }
  return null;
}

export function getDeliveryCharge() {
  try {
    const business = readBusiness();
    const fromBusiness = Number(business.deliveryCharge);
    if (Number.isFinite(fromBusiness) && fromBusiness >= 0) return Math.round(fromBusiness);
  } catch {
    // ignore
  }
  const fromEnv = Number(process.env.DELIVERY_CHARGE);
  if (Number.isFinite(fromEnv) && fromEnv >= 0) return Math.round(fromEnv);
  const fromCatalog = deliveryFromCatalogJson();
  if (fromCatalog !== null) return fromCatalog;
  return 400;
}

export function syncDeliveryInCatalogFiles(charge) {
  const rounded = Math.max(0, Math.round(Number(charge) || 0));
  for (const file of catalogFiles) {
    const catalog = JSON.parse(readFileSync(file, "utf8"));
    catalog.delivery = {
      ...(catalog.delivery || {}),
      chargePKR: rounded,
      chargeType: catalog.delivery?.chargeType || "per_order",
      includedInProductPrices: catalog.delivery?.includedInProductPrices ?? false,
    };
    writeJson(file, catalog);
  }
}

export function readBusiness() {
  return JSON.parse(readFileSync(businessFile, "utf8"));
}

export function writeBusiness(input) {
  const current = readBusiness();
  if (input.deliveryCharge !== undefined && input.deliveryCharge !== "") {
    current.deliveryCharge = Math.max(0, Math.round(Number(input.deliveryCharge) || 0));
    syncDeliveryInCatalogFiles(current.deliveryCharge);
  }
  if (input.whatsappNumber !== undefined) {
    current.whatsappNumber = String(input.whatsappNumber || "").trim();
  }
  if (input.instagram !== undefined) {
    current.instagram = String(input.instagram || "").trim();
  }
  if (input.facebook !== undefined) {
    current.facebook = String(input.facebook || "").trim();
  }
  if (input.tiktok !== undefined) {
    current.tiktok = String(input.tiktok || "").trim();
  }
  if (
    input.bankName !== undefined ||
    input.accountTitle !== undefined ||
    input.accountNumber !== undefined ||
    input.iban !== undefined
  ) {
    current.bank = {
      name: String(input.bankName ?? current.bank?.name ?? "").trim(),
      accountTitle: String(input.accountTitle ?? current.bank?.accountTitle ?? "").trim(),
      accountNumber: String(input.accountNumber ?? current.bank?.accountNumber ?? "").trim(),
      iban: String(input.iban ?? current.bank?.iban ?? "").trim(),
    };
  }
  writeJson(businessFile, current);
  return current;
}
