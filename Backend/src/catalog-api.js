import { DECANT_ML, priceKey } from "./sizes.js";
import { getDeliveryCharge, getFreeDeliveryMinSubtotal } from "./website-files.js";

export function buildCatalogPayload(db) {
  const rows = db.prepare("SELECT * FROM products WHERE active = 1 ORDER BY name").all();
  return {
    updatedAt: new Date().toISOString(),
    deliveryCharge: getDeliveryCharge(),
    freeDeliveryMinSubtotal: getFreeDeliveryMinSubtotal(),
    products: rows.map((row) => ({
      id: row.id,
      sizes: Object.fromEntries(DECANT_ML.map((ml) => [`${ml}ml`, row[priceKey(ml)]])),
    })),
  };
}