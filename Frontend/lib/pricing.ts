import { getDeliveryCharge, getFreeDeliveryMinSubtotal } from "@/lib/catalog-store";
import type { DecantSize, Product } from "@/lib/types";

/** Subtotal at or above threshold → free delivery. */
export function deliveryForSubtotal(subtotal: number) {
  const charge = getDeliveryCharge();
  const threshold = getFreeDeliveryMinSubtotal();
  const sub = Math.round(subtotal);
  if (threshold > 0 && sub >= threshold) return 0;
  return charge;
}

export function formatPkr(amount: number) {
  const rounded = Math.round(amount);
  const formatted = rounded.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return `PKR ${formatted}`;
}

export function fromPrice(product: Product) {
  const prices = Object.values(product.sizes).filter((price) => price > 0);
  return prices.length > 0 ? Math.min(...prices) : 0;
}

export function unitPrice(product: Product, size: DecantSize) {
  return product.sizes[size];
}

export function lineTotal(price: number, quantity: number) {
  return price * quantity;
}

export function orderTotals(subtotal: number) {
  const delivery = deliveryForSubtotal(subtotal);
  return {
    subtotal,
    delivery,
    total: subtotal + delivery,
  };
}
