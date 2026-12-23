"use client";

import { useEffect, useState } from "react";
import { getFreeDeliveryReturningCustomers } from "@/lib/catalog-store";
import { deliveryForSubtotal } from "@/lib/pricing";
import { fetchDeliveryQuote, type DeliveryQuote } from "@/lib/delivery-quote";

export function useDeliveryQuote(
  subtotal: number,
  mobile = "",
  whatsapp = "",
) {
  const [quote, setQuote] = useState<DeliveryQuote | null>(null);

  useEffect(() => {
    const fallback: DeliveryQuote = {
      delivery: deliveryForSubtotal(subtotal),
      reason: "standard",
    };

    let cancelled = false;
    const timer = window.setTimeout(() => {
      fetchDeliveryQuote(subtotal, mobile, whatsapp)
        .then((next) => {
          if (!cancelled) setQuote(next);
        })
        .catch(() => {
          if (!cancelled) setQuote(fallback);
        });
    }, 280);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [subtotal, mobile, whatsapp]);

  const delivery = quote?.delivery ?? deliveryForSubtotal(subtotal);
  const reason = quote?.reason ?? "standard";
  const returningOffer = getFreeDeliveryReturningCustomers();

  return { delivery, reason, total: subtotal + delivery, ready: quote !== null, returningOffer };
}