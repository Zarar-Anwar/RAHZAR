import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { db } from "./db.js";

const SHOP_SETTINGS_BUSINESS_KEY = "business";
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
  return 300;
}

export function getFreeDeliveryMinSubtotal() {
  try {
    const business = readBusiness();
    const fromBusiness = Number(business.freeDeliveryMinSubtotal);
    if (Number.isFinite(fromBusiness) && fromBusiness >= 0) return Math.round(fromBusiness);
  } catch {
    // ignore
  }
  try {
    const path = catalogFiles[0];
    if (path) {
      const catalog = JSON.parse(readFileSync(path, "utf8"));
      const value = Number(catalog?.delivery?.freeWhenSubtotalAbovePKR);
      if (Number.isFinite(value) && value >= 0) return Math.round(value);
    }
  } catch {
    // ignore
  }
  return 5000;
}

export function getFreeDeliveryReturningCustomers() {
  try {
    const business = readBusiness();
    return business.freeDeliveryReturningCustomers === true;
  } catch {
    return false;
  }
}

export function getUseOriginalProductImages() {
  try {
    const business = readBusiness();
    return business.useOriginalProductImages === true;
  } catch {
    return false;
  }
}

export function syncDeliveryInCatalogFiles(charge, freeAbove) {
  const roundedCharge = Math.max(0, Math.round(Number(charge) || 0));
  const roundedFreeAbove = Math.max(0, Math.round(Number(freeAbove) || 0));
  for (const file of catalogFiles) {
    const catalog = JSON.parse(readFileSync(file, "utf8"));
    catalog.delivery = {
      ...(catalog.delivery || {}),
      chargePKR: roundedCharge,
      freeWhenSubtotalAbovePKR: roundedFreeAbove,
      chargeType: catalog.delivery?.chargeType || "per_order",
      includedInProductPrices: catalog.delivery?.includedInProductPrices ?? false,
    };
    writeJson(file, catalog);
  }
}

function ensureBusinessInDb() {
  const row = db
    .prepare("SELECT value FROM shop_settings WHERE key = ?")
    .get(SHOP_SETTINGS_BUSINESS_KEY);
  if (row) return;

  if (existsSync(businessFile)) {
    const fromFile = JSON.parse(readFileSync(businessFile, "utf8"));
    persistBusiness(fromFile);
    return;
  }

  persistBusiness({});
}

export function persistBusiness(business) {
  db.prepare(
    `INSERT OR REPLACE INTO shop_settings (key, value) VALUES (?, ?)`,
  ).run(SHOP_SETTINGS_BUSINESS_KEY, JSON.stringify(business));
}

/** Write shop settings JSON for the Next.js build (server); SQLite remains source of truth. */
export function exportBusinessJson(business = readBusiness()) {
  writeJson(businessFile, business);
}

/** SQLite → business.json + catalogue JSON files (run after git pull on the server). */
export function exportRuntimeFromDatabase({ orderApiUrl } = {}) {
  ensureBusinessInDb();
  let business = readBusiness();
  if (orderApiUrl && String(orderApiUrl).trim()) {
    business = { ...business, orderApiUrl: String(orderApiUrl).trim() };
    persistBusiness(business);
  }
  exportBusinessJson(business);
  publishCatalogue();
  return business;
}

export function readBusiness() {
  ensureBusinessInDb();
  const row = db
    .prepare("SELECT value FROM shop_settings WHERE key = ?")
    .get(SHOP_SETTINGS_BUSINESS_KEY);
  return JSON.parse(row.value);
}

export function writeBusiness(input) {
  const current = readBusiness();
  if (input.deliveryCharge !== undefined && input.deliveryCharge !== "") {
    current.deliveryCharge = Math.max(0, Math.round(Number(input.deliveryCharge) || 0));
  }
  if (input.freeDeliveryMinSubtotal !== undefined && input.freeDeliveryMinSubtotal !== "") {
    current.freeDeliveryMinSubtotal = Math.max(
      0,
      Math.round(Number(input.freeDeliveryMinSubtotal) || 0),
    );
  }
  if (input._deliveryForm === "1") {
    current.freeDeliveryReturningCustomers =
      input.freeDeliveryReturningCustomers === "1" ||
      input.freeDeliveryReturningCustomers === "on";
  }
  if (
    (input.deliveryCharge !== undefined && input.deliveryCharge !== "") ||
    (input.freeDeliveryMinSubtotal !== undefined && input.freeDeliveryMinSubtotal !== "")
  ) {
    syncDeliveryInCatalogFiles(
      current.deliveryCharge ?? getDeliveryCharge(),
      current.freeDeliveryMinSubtotal ?? getFreeDeliveryMinSubtotal(),
    );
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
  if (input.maintenanceNotice !== undefined) {
    current.maintenanceNotice = String(input.maintenanceNotice ?? "").trim();
    current.showMaintenanceBanner =
      input.showMaintenanceBanner === "1" || input.showMaintenanceBanner === "on";
    current.acceptingOrders =
      input.acceptingOrders === "1" || input.acceptingOrders === "on";
    current.freeDeliveryReturningCustomers =
      input.freeDeliveryReturningCustomers === "1" ||
      input.freeDeliveryReturningCustomers === "on";
    current.useOriginalProductImages =
      input.useOriginalProductImages === "1" || input.useOriginalProductImages === "on";
    if (input.orderNotificationEmail !== undefined) {
      current.orderNotificationEmail = String(input.orderNotificationEmail ?? "").trim();
    }
    if (input.adminOtpEmail !== undefined) {
      current.adminOtpEmail = String(input.adminOtpEmail ?? "").trim();
    }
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
  persistBusiness(current);
  exportBusinessJson(current);
  return current;
}
