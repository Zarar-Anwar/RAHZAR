import { siteConfig } from "@/config/site";

export type DeliveryQuoteReason = "returning_customer" | "subtotal_free" | "standard";

export type DeliveryQuote = {
  delivery: number;
  reason: DeliveryQuoteReason;
};

function quoteApiUrl() {
  const base = siteConfig.orderApiUrl?.trim() || "";
  if (base) return `${base.replace(/\/$/, "")}/api/delivery-quote`;
  if (typeof window !== "undefined") return `${window.location.origin}/api/delivery-quote`;
  return "/api/delivery-quote";
}

export async function fetchDeliveryQuote(
  subtotal: number,
  mobile = "",
  whatsapp = "",
): Promise<DeliveryQuote> {
  const response = await fetch(quoteApiUrl(), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    cache: "no-store",
    body: JSON.stringify({
      subtotal: Math.round(subtotal),
      mobile: mobile.trim(),
      whatsapp: whatsapp.trim(),
    }),
  });
  if (!response.ok) throw new Error("Delivery quote failed");
  return (await response.json()) as DeliveryQuote;
}