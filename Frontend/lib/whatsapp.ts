import { siteConfig } from "@/config/site";
import { formatPkr } from "@/lib/pricing";
import type { PendingOrder } from "@/lib/types";

export function digitsOnly(value: string) {
  return value.replace(/\D/g, "");
}

export function whatsappHref(message?: string) {
  const number = digitsOnly(siteConfig.whatsappNumber);
  const text = message ? `?text=${encodeURIComponent(message)}` : "";

  if (!number) {
    return message ? `https://wa.me/${text}` : "";
  }

  return `https://wa.me/${number}${text}`;
}

export function buildOrderMessage(order: PendingOrder) {
  const items = order.items
    .map(
      (item) =>
        `• ${item.name} (${item.brand}) — ${item.size} × ${item.quantity} — ${formatPkr(item.lineTotal)}`,
    )
    .join("\n");

  return [
    "Hello RAHZAR,",
    "",
    "I have transferred the order amount and I am sending my payment screenshot for manual verification.",
    "",
    `Order reference: ${order.reference}`,
    `Name: ${order.customer.fullName}`,
    `Mobile: ${order.customer.mobile}`,
    `WhatsApp: ${order.customer.whatsapp}`,
    `City: ${order.customer.city}`,
    `Address: ${order.customer.address}`,
    order.customer.notes ? `Notes: ${order.customer.notes}` : "",
    "",
    "Fragrances:",
    items,
    "",
    `Subtotal: ${formatPkr(order.subtotal)}`,
    `Delivery: ${formatPkr(order.delivery)}`,
    `Total payable: ${formatPkr(order.total)}`,
  ]
    .filter((line, index, lines) => line !== "" || lines[index - 1] !== "")
    .join("\n");
}
