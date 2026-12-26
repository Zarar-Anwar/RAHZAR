import { db } from "./db.js";
import { STOCK_DEDUCT_SQL } from "./order-status.js";
import { loadPaidUnitsSoldByProductSize } from "./sold-units.js";
import { DECANT_ML, stockKey } from "./sizes.js";

const ACTIVE_STATUSES = ["awaiting_payment", "payment_received", "processing", "shipped"];

const revenueEligible = `status != 'cancelled'`;
const soldEligible = `o.status IN (${STOCK_DEDUCT_SQL})`;

export function getOrderAnalytics() {
  const totals = db
    .prepare(
      `SELECT
        COUNT(*) AS order_count,
        COALESCE(SUM(subtotal), 0) AS revenue_total,
        COALESCE(SUM(delivery), 0) AS delivery_collected
       FROM orders
       WHERE ${revenueEligible}`,
    )
    .get();

  const byStatus = db
    .prepare(
      `SELECT status, COUNT(*) AS orders, COALESCE(SUM(subtotal), 0) AS revenue
       FROM orders
       GROUP BY status
       ORDER BY orders DESC`,
    )
    .all();

  const unitsSold = db
    .prepare(
      `SELECT COALESCE(SUM(oi.quantity), 0) AS units
       FROM order_items oi
       JOIN orders o ON o.id = oi.order_id
       WHERE ${soldEligible}`,
    )
    .get();

  const topDecants = db
    .prepare(
      `SELECT oi.product_id, oi.name, oi.brand, oi.size,
              SUM(oi.quantity) AS units_sold,
              SUM(oi.line_total) AS line_revenue
       FROM order_items oi
       JOIN orders o ON o.id = oi.order_id
       WHERE ${soldEligible} AND oi.product_id != 'custom'
       GROUP BY oi.product_id, oi.size
       ORDER BY units_sold DESC
       LIMIT 12`,
    )
    .all();

  const topProducts = db
    .prepare(
      `SELECT oi.product_id, oi.brand, oi.name,
              SUM(oi.quantity) AS units_sold,
              SUM(oi.line_total) AS line_revenue
       FROM order_items oi
       JOIN orders o ON o.id = oi.order_id
       WHERE ${soldEligible} AND oi.product_id != 'custom'
       GROUP BY oi.product_id
       ORDER BY units_sold DESC
       LIMIT 8`,
    )
    .all();

  const { byProduct, byProductSize } = loadPaidUnitsSoldByProductSize();

  const inventory = db.prepare("SELECT * FROM products ORDER BY name").all().map((row) => {
    const bySize = Object.fromEntries(
      DECANT_ML.map((ml) => [`${ml}ml`, Math.max(0, Math.round(Number(row[stockKey(ml)]) || 0))]),
    );
    const bySizeListed = Object.fromEntries(
      DECANT_ML.map((ml) => {
        const size = `${ml}ml`;
        const remaining = bySize[size];
        const sold = byProductSize.get(`${row.id}\0${size}`) ?? 0;
        return [size, remaining + sold];
      }),
    );
    const remaining = DECANT_ML.reduce((sum, ml) => sum + bySize[`${ml}ml`], 0);
    const listed = DECANT_ML.reduce((sum, ml) => sum + bySizeListed[`${ml}ml`], 0);
    const unitsSoldProduct = byProduct.get(row.id) ?? 0;
    return {
      id: row.id,
      brand: row.brand,
      name: row.name,
      active: Boolean(row.active),
      bySize,
      bySizeListed,
      remaining,
      listed,
      unitsSold: unitsSoldProduct,
    };
  });

  return {
    orderCount: totals.order_count,
    revenueTotal: totals.revenue_total,
    deliveryCollected: totals.delivery_collected,
    unitsSold: unitsSold?.units ?? 0,
    byStatus,
    topDecants,
    topProducts,
    inventory,
    activeStatuses: ACTIVE_STATUSES,
  };
}