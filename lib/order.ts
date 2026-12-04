import type { PendingOrder } from "@/lib/types";

export const ORDER_STORAGE_KEY = "rahzar-pending-order";

export function createOrderReference(date = new Date()) {
  const year = date.getFullYear().toString().slice(2);
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const suffix = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `RZ-${year}${month}${day}-${suffix}`;
}

export function savePendingOrder(order: PendingOrder) {
  sessionStorage.setItem(ORDER_STORAGE_KEY, JSON.stringify(order));
}

export function readPendingOrder(): PendingOrder | null {
  const raw = sessionStorage.getItem(ORDER_STORAGE_KEY);
  if (!raw) return null;

  try {
    const order = JSON.parse(raw) as PendingOrder;
    if (!order || order.status !== "awaiting_payment" || !order.reference) return null;
    return order;
  } catch {
    return null;
  }
}
