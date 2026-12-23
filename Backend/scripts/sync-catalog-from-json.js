/**
 * Copy prices and stock from Frontend/data/rahzar-products.json into SQLite,
 * then write the JSON files back (same as saving every product in admin).
 *
 * WARNING: On production this OVERWRITES the live SQLite catalogue with whatever
 * is in git. Prefer admin saves or export-runtime-from-db.js (DB → JSON).
 *
 *   node scripts/sync-catalog-from-json.js
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { db } from "../src/db.js";
import { publishCatalogue } from "../src/website-files.js";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const catalogPath = path.join(root, "Frontend", "data", "rahzar-products.json");
const catalog = JSON.parse(readFileSync(catalogPath, "utf8"));

const update = db.prepare(`
  UPDATE products
  SET price_2 = ?, price_5 = ?, price_10 = ?, price_15 = ?, price_100 = ?,
      stock_2 = ?, stock_5 = ?, stock_10 = ?, stock_15 = ?, stock_100 = ?,
      active = ?
  WHERE id = ?
`);

for (const product of catalog.products) {
  const price = (ml) => product.sizes.find((size) => size.ml === ml)?.pricePKR ?? 0;
  const stock = (ml) => product.sizes.find((size) => size.ml === ml)?.stock ?? 0;
  update.run(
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
    product.isActive === false ? 0 : 1,
    product.id,
  );
}

publishCatalogue();
console.log("SQLite catalogue synced from Frontend/data/rahzar-products.json");