import { DECANT_ML, priceKey } from "./sizes.js";
import {
  getDeliveryCharge,
  getFreeDeliveryMinSubtotal,
  getFreeDeliveryReturningCustomers,
  getUseOriginalProductImages,
  readBusiness,
} from "./website-files.js";

export function buildCatalogPayload(db) {
  const rows = db.prepare("SELECT * FROM products WHERE active = 1 ORDER BY name").all();
  const soldRows = db
    .prepare(
      `SELECT oi.product_id, COALESCE(SUM(oi.quantity), 0) AS sold
       FROM order_items oi
       JOIN orders o ON o.id = oi.order_id
       WHERE o.status != 'cancelled' AND oi.product_id != 'custom'
       GROUP BY oi.product_id`,
    )
    .all();
  const unitsSoldById = Object.fromEntries(soldRows.map((row) => [row.product_id, row.sold]));
  const business = readBusiness();
  return {
    updatedAt: new Date().toISOString(),
    deliveryCharge: getDeliveryCharge(),
    freeDeliveryMinSubtotal: getFreeDeliveryMinSubtotal(),
    shop: {
      showMaintenanceBanner: business.showMaintenanceBanner !== false,
      maintenanceNotice: String(business.maintenanceNotice || ""),
      acceptingOrders: business.acceptingOrders === true,
      freeDeliveryReturningCustomers: getFreeDeliveryReturningCustomers(),
      useOriginalProductImages: getUseOriginalProductImages(),
    },
    products: rows.map((row) => ({
      id: row.id,
      sizes: Object.fromEntries(DECANT_ML.map((ml) => [`${ml}ml`, row[priceKey(ml)]])),
      stock: Object.fromEntries(
        DECANT_ML.map((ml) => [`${ml}ml`, Math.max(0, Math.round(Number(row[`stock_${ml}`]) || 0))]),
      ),
      unitsSold: unitsSoldById[row.id] ?? 0,
    })),
  };
}