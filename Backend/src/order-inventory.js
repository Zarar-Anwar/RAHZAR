import { db } from "./db.js";
import { statusDeductsStock } from "./order-status.js";
import {
  deductStockForLines,
  orderLinesFromDb,
  restoreStockForLines,
  validateStockForLines,
} from "./stock.js";

export function commitOrderInventory(orderId) {
  const order = db.prepare("SELECT inventory_applied, status FROM orders WHERE id = ?").get(orderId);
  if (!order || order.inventory_applied) return { ok: true };
  if (!statusDeductsStock(order.status)) return { ok: true };
  const lines = orderLinesFromDb(orderId);
  const check = validateStockForLines(lines, { excludeOrderId: orderId });
  if (check.error) return check;
  deductStockForLines(lines);
  db.prepare("UPDATE orders SET inventory_applied = 1 WHERE id = ?").run(orderId);
  return { ok: true };
}

export function releaseOrderInventory(orderId) {
  const order = db.prepare("SELECT inventory_applied FROM orders WHERE id = ?").get(orderId);
  if (!order?.inventory_applied) return { ok: true };
  restoreStockForLines(orderLinesFromDb(orderId));
  db.prepare("UPDATE orders SET inventory_applied = 0 WHERE id = ?").run(orderId);
  return { ok: true };
}

/** Align shelf stock with payment flags (safe to run on startup). */
export function reconcileOrderInventory() {
  const pendingRelease = db
    .prepare(
      `SELECT id FROM orders
       WHERE inventory_applied = 1 AND status NOT IN ('payment_received', 'processing', 'shipped')`,
    )
    .all();
  for (const row of pendingRelease) {
    releaseOrderInventory(row.id);
  }

  const needsCommit = db
    .prepare(
      `SELECT id FROM orders
       WHERE inventory_applied = 0 AND status IN ('payment_received', 'processing', 'shipped')`,
    )
    .all();
  for (const row of needsCommit) {
    const result = commitOrderInventory(row.id);
    if (result.error) {
      console.warn(`Inventory reconcile skipped order ${row.id}: ${result.error}`);
    }
  }
}