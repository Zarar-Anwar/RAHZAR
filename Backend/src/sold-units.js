import { db } from "./db.js";
import { STOCK_DEDUCT_SQL } from "./order-status.js";

/** Units sold (payment cleared) per product and decant size. */
export function loadPaidUnitsSoldByProductSize() {
  const rows = db
    .prepare(
      `SELECT oi.product_id, oi.size, COALESCE(SUM(oi.quantity), 0) AS sold
       FROM order_items oi
       JOIN orders o ON o.id = oi.order_id
       WHERE o.status IN (${STOCK_DEDUCT_SQL}) AND oi.product_id != 'custom'
       GROUP BY oi.product_id, oi.size`,
    )
    .all();
  const byProduct = new Map();
  const byProductSize = new Map();
  for (const row of rows) {
    const key = `${row.product_id}\0${row.size}`;
    byProductSize.set(key, row.sold);
    byProduct.set(row.product_id, (byProduct.get(row.product_id) ?? 0) + row.sold);
  }
  return { byProduct, byProductSize };
}