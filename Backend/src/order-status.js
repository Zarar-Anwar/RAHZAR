/** Orders that have cleared payment — stock is deducted while in these statuses. */
export const STOCK_DEDUCT_STATUSES = ["payment_received", "processing", "shipped"];

export const STOCK_DEDUCT_SQL = STOCK_DEDUCT_STATUSES.map((s) => `'${s}'`).join(", ");

export function statusDeductsStock(status) {
  return STOCK_DEDUCT_STATUSES.includes(status);
}