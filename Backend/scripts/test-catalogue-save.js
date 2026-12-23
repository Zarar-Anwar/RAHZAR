import { saveCatalogueRow } from "../src/catalogue-save.js";
import { db } from "../src/db.js";

const row = db.prepare("SELECT id, name, price_5 FROM products WHERE id = ?").get("afnan-9pm");
console.log("before", row);
const result = saveCatalogueRow("afnan-9pm", {
  price_5: 5,
  stock_5: 3,
  price_10: 0,
  stock_10: 3,
  price_15: 0,
  stock_15: 3,
  price_100: 0,
  stock_100: 0,
  active: "1",
});
console.log("result", result);
console.log("after", db.prepare("SELECT price_5 FROM products WHERE id = ?").get("afnan-9pm"));