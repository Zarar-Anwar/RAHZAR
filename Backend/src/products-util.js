import { db } from "./db.js";
import { DECANT_ML, listingKey, stockKey } from "./sizes.js";

export function slugify(value) {
  return String(value || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 72);
}

export function uniqueProductId(brand, name, preferredId) {
  let base = slugify(preferredId || `${brand}-${name}`);
  if (!base) base = `decant-${Date.now()}`;
  let id = base;
  let suffix = 2;
  while (db.prepare("SELECT id FROM products WHERE id = ?").get(id)) {
    id = `${base}-${suffix}`;
    suffix += 1;
  }
  return id;
}

export function parseProductBody(body, { existingId } = {}) {
  const number = (value) => Math.max(0, Math.round(Number(value) || 0));
  const existing = existingId
    ? db.prepare("SELECT * FROM products WHERE id = ?").get(existingId)
    : null;
  if (existingId && !existing) {
    return { error: "That decant is no longer in the catalogue." };
  }

  const brand = String(body.brand || existing?.brand || "").trim();
  const name = String(body.name || existing?.name || "").trim();
  const categoryInput = body.category !== undefined ? String(body.category || "").trim() : existing?.category;
  const category = String(categoryInput || "Unisex").trim();
  const allowed = new Set(["Men", "Women", "Unisex"]);
  const audience = allowed.has(category) ? category : existing?.category || "Unisex";
  const description = String(
    body.description !== undefined
      ? body.description
      : existing?.description || "Decanted from sealed original branded perfume",
  ).trim();
  const id = existingId || uniqueProductId(brand, name, body.id);

  if (brand.length < 2 || name.length < 2) {
    return { error: "Brand and decant name are required." };
  }

  const stocks = Object.fromEntries(DECANT_ML.map((ml) => [stockKey(ml), number(body[stockKey(ml)])]));
  const listings = Object.fromEntries(
    DECANT_ML.map((ml) => {
      const key = listingKey(ml);
      const stock = stocks[stockKey(ml)];
      const fromBody = body[key] !== undefined ? number(body[key]) : null;
      const previous = existing ? Math.max(0, Math.round(Number(existing[key]) || 0)) : 0;
      const listed = fromBody ?? Math.max(previous, stock);
      return [key, Math.max(listed, stock)];
    }),
  );

  return {
    id,
    brand,
    name,
    category: audience,
    description,
    active: body.active === "1" || body.active === 1 || body.active === true ? 1 : 0,
    price_2: 0,
    price_5: number(body.price_5),
    price_10: number(body.price_10),
    price_15: number(body.price_15),
    price_100: number(body.price_100),
    stock_2: 0,
    stock_5: stocks.stock_5,
    stock_10: stocks.stock_10,
    stock_15: stocks.stock_15,
    stock_100: stocks.stock_100,
    listing_5: listings.listing_5,
    listing_10: listings.listing_10,
    listing_15: listings.listing_15,
    listing_100: listings.listing_100,
  };
}