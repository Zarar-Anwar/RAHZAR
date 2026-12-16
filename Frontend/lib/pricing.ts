import { getDeliveryCharge } from "@/lib/catalog-store";
import type { DecantSize, Product } from "@/lib/types";

export function formatPkr(amount: number) {
  const rounded = Math.round(amount);
  const formatted = rounded.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return `PKR ${formatted}`;
}

export function fromPrice(product: Product) {
  return Math.min(...Object.values(product.sizes));
}

export function unitPrice(product: Product, size: DecantSize) {
  return product.sizes[size];
}

export function lineTotal(price: number, quantity: number) {
  return price * quantity;
}

export function orderTotals(subtotal: number) {
  const delivery = getDeliveryCharge();
  return {
    subtotal,
    delivery,
    total: subtotal + delivery,
  };
}
