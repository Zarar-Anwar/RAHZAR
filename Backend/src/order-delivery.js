import { computeDeliveryAmount } from "./delivery-settings.js";

export function normalizePhone(value) {
  const digits = String(value || "").replace(/\D/g, "");
  if (digits.length < 10) return "";
  return digits.slice(-10);
}

/** True when this mobile/WhatsApp already has at least one non-cancelled order. */
export function isReturningCustomer(db, mobile, whatsapp) {
  const keys = new Set(
    [normalizePhone(mobile), normalizePhone(whatsapp)].filter((value) => value.length > 0),
  );
  if (keys.size === 0) return false;

  const orders = db
    .prepare(`SELECT mobile, whatsapp FROM orders WHERE status != 'cancelled'`)
    .all();

  for (const order of orders) {
    const orderKeys = [normalizePhone(order.mobile), normalizePhone(order.whatsapp)].filter(
      Boolean,
    );
    for (const key of keys) {
      if (orderKeys.includes(key)) return true;
    }
  }
  return false;
}

export function calculateOrderDelivery({
  subtotal,
  mobile = "",
  whatsapp = "",
  charge,
  freeAbove,
  freeReturningEnabled,
  db,
}) {
  const sub = Math.round(Number(subtotal) || 0);

  if (freeReturningEnabled && db && isReturningCustomer(db, mobile, whatsapp)) {
    return { delivery: 0, reason: "returning_customer" };
  }

  const delivery = computeDeliveryAmount(sub, charge, freeAbove);
  if (delivery === 0 && freeAbove > 0 && sub >= freeAbove) {
    return { delivery: 0, reason: "subtotal_free" };
  }

  return { delivery, reason: "standard" };
}