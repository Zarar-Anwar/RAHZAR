import { db } from "./db.js";
import { DECANT_ML, priceKey, stockKey } from "./sizes.js";

function roundField(value) {
  return Math.max(0, Math.round(Number(value) || 0));
}

/**
 * Update only prices, stock, and shop visibility from the catalogue grid form.
 * Brand and name always come from the existing database row.
 */
export function saveCatalogueRow(productId, body) {
  const id = String(productId || "").trim();
  if (!id) {
    return { error: "Missing decant id." };
  }

  const existing = db.prepare("SELECT * FROM products WHERE id = ?").get(id);
  if (!existing) {
    return { error: `Decant “${id}” was not found. Refresh the catalogue page.` };
  }

  const prices = Object.fromEntries(DECANT_ML.map((ml) => [priceKey(ml), roundField(body[priceKey(ml)])]));
  const stocks = Object.fromEntries(DECANT_ML.map((ml) => [stockKey(ml), roundField(body[stockKey(ml)])]));
  const active = body.active === "1" || body.active === 1 || body.active === true ? 1 : 0;

  db.prepare(
    `UPDATE products
     SET price_5 = ?, price_10 = ?, price_15 = ?, price_100 = ?,
         stock_5 = ?, stock_10 = ?, stock_15 = ?, stock_100 = ?,
         active = ?
     WHERE id = ?`,
  ).run(
    prices.price_5,
    prices.price_10,
    prices.price_15,
    prices.price_100,
    stocks.stock_5,
    stocks.stock_10,
    stocks.stock_15,
    stocks.stock_100,
    active,
    id,
  );

  return { id };
}