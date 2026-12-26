import { db } from "./db.js";
import { DECANT_ML, stockKey } from "./sizes.js";

const ACTIVE_STATUSES = ["awaiting_payment", "payment_received", "processing", "shipped"];

export function getOrderAnalytics() {
  const totals = db
    .prepare(
      `SELECT
        COUNT(*) AS order_count,
        COALESCE(SUM(total), 0) AS revenue_total,
        COALESCE(SUM(subtotal), 0) AS perfume_revenue,
        COALESCE(SUM(delivery), 0) AS delivery_revenue
       FROM orders
       WHERE status != 'cancelled'`,
    )
    .get();

  const byStatus = db
    .prepare(
      `SELECT status, COUNT(*) AS orders, COALESCE(SUM(total), 0) AS revenue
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
       WHERE o.status != 'cancelled'`,
    )
    .get();

  const topDecants = db
    .prepare(
      `SELECT oi.product_id, oi.name, oi.brand, oi.size,
              SUM(oi.quantity) AS units_sold,
              SUM(oi.line_total) AS line_revenue
       FROM order_items oi
       JOIN orders o ON o.id = oi.order_id
       WHERE o.status != 'cancelled' AND oi.product_id != 'custom'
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
       WHERE o.status != 'cancelled' AND oi.product_id != 'custom'
       GROUP BY oi.product_id
       ORDER BY units_sold DESC
       LIMIT 8`,
    )
    .all();

  const inventory = db.prepare("SELECT * FROM products ORDER BY name").all().map((row) => {
    const bySize = Object.fromEntries(
      DECANT_ML.map((ml) => [`${ml}ml`, Math.max(0, Math.round(Number(row[stockKey(ml)]) || 0))]),
    );
    const remaining = DECANT_ML.reduce((sum, ml) => sum + bySize[`${ml}ml`], 0);
    const soldRow = db
      .prepare(
        `SELECT COALESCE(SUM(oi.quantity), 0) AS sold
         FROM order_items oi
         JOIN orders o ON o.id = oi.order_id
         WHERE o.status != 'cancelled' AND oi.product_id = ?`,
      )
      .get(row.id);
    return {
      id: row.id,
      brand: row.brand,
      name: row.name,
      active: Boolean(row.active),
      bySize,
      remaining,
      unitsSold: soldRow?.sold ?? 0,
    };
  });

  return {
    orderCount: totals.order_count,
    revenueTotal: totals.revenue_total,
    perfumeRevenue: totals.perfume_revenue,
    deliveryRevenue: totals.delivery_revenue,
    unitsSold: unitsSold?.units ?? 0,
    byStatus,
    topDecants,
    topProducts,
    inventory,
    activeStatuses: ACTIVE_STATUSES,
  };
}