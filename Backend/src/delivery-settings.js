/** Orders with subtotal at or above `freeAbove` ship free (0 delivery). */
export function computeDeliveryAmount(subtotal, charge, freeAbove) {
  const sub = Math.round(Number(subtotal) || 0);
  const fee = Math.max(0, Math.round(Number(charge) || 0));
  const threshold = Math.max(0, Math.round(Number(freeAbove) || 0));
  if (threshold > 0 && sub >= threshold) return 0;
  return fee;
}