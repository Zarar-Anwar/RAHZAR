import { db } from "./db.js";
import { DECANT_ML, stockKey } from "./sizes.js";

export function sizeLabelToMl(size) {
  const ml = Number(String(size || "").replace(/ml/i, "").trim());
  return Number.isFinite(ml) ? ml : 0;
}

function getStock(row, ml) {
  const key = stockKey(ml);
  return Math.max(0, Math.round(Number(row[key]) || 0));
}

export function getProductStockRow(productId) {
  if (!productId || productId === "custom") return null;
  return db.prepare("SELECT * FROM products WHERE id = ?").get(productId);
}

/** Validate catalogue lines have enough stock. */
export function validateStockForLines(lines) {
  for (const line of lines) {
    if (line.productId === "custom" || !line.productId) continue;
    const ml = sizeLabelToMl(line.size);
    if (!DECANT_ML.includes(ml)) {
      return { error: `Unknown decant size: ${line.size}` };
    }
    const row = getProductStockRow(line.productId);
    if (!row) {
      return {
        error: `No stock record for ${line.brand ? `${line.brand} ` : ""}${line.name || line.productId}.`,
      };
    }
    const available = getStock(row, ml);
    const qty = Math.floor(Number(line.quantity) || 0);
    if (qty > available) {
      return {
        error: `Not enough stock for ${row.brand} ${row.name} (${line.size}). Only ${available} left.`,
      };
    }
  }
  return { ok: true };
}

export function applyStockDeltaForLines(lines, direction) {
  const delta = direction < 0 ? -1 : 1;
  for (const line of lines) {
    if (line.productId === "custom" || !line.productId) continue;
    const ml = sizeLabelToMl(line.size);
    if (!DECANT_ML.includes(ml)) continue;
    const qty = Math.floor(Number(line.quantity) || 0);
    if (qty < 1) continue;
    const row = getProductStockRow(line.productId);
    if (!row) {
      return {
        error: `No stock record for ${line.brand ? `${line.brand} ` : ""}${line.name || line.productId}.`,
      };
    }
    const key = stockKey(ml);
    const next = Math.max(0, getStock(row, ml) + delta * qty);
    db.prepare(`UPDATE products SET ${key} = ? WHERE id = ?`).run(next, line.productId);
    row[key] = next;
  }
}

export function deductStockForLines(lines) {
  applyStockDeltaForLines(lines, -1);
  return { ok: true };
}

export function reserveStockForLines(lines) {
  const check = validateStockForLines(lines);
  if (check.error) return check;
  deductStockForLines(lines);
  return { ok: true };
}

export function restoreStockForLines(lines) {
  applyStockDeltaForLines(lines, 1);
  return { ok: true };
}

export function orderLinesFromDb(orderId) {
  return db
    .prepare("SELECT product_id AS productId, size, quantity FROM order_items WHERE order_id = ?")
    .all(orderId);
}

export function restoreStockForOrder(orderId) {
  return restoreStockForLines(orderLinesFromDb(orderId));
}