"use client";

import { useCatalog } from "@/context/CatalogProvider";
import {
  getDeliveryCharge,
  getFreeDeliveryMinSubtotal,
  getFreeDeliveryReturningCustomers,
} from "@/lib/catalog-store";
import { formatPkr } from "@/lib/pricing";
import { useDeliveryQuote } from "@/lib/use-delivery-quote";
import type { ReactNode } from "react";

export function OrderSummary({
  subtotal,
  mobile = "",
  whatsapp = "",
  action,
}: {
  subtotal: number;
  mobile?: string;
  whatsapp?: string;
  action?: ReactNode;
}) {
  useCatalog();
  const deliveryFee = getDeliveryCharge();
  const freeAbove = getFreeDeliveryMinSubtotal();
  const returningOffer = getFreeDeliveryReturningCustomers();
  const { delivery, reason, total } = useDeliveryQuote(subtotal, mobile, whatsapp);

  return (
    <aside className="surface-panel sticky top-28 p-6 lg:p-7">
      <p className="eyebrow">Checkout</p>
      <h2 className="title-serif mt-3 text-3xl">Order summary</h2>
      <div className="gold-rule mt-4 max-w-[8rem]" />
      <dl className="mt-6 space-y-4 text-sm">
        <div className="flex items-center justify-between gap-4">
          <dt className="text-ink/70">Subtotal</dt>
          <dd>{formatPkr(subtotal)}</dd>
        </div>
        <div className="flex items-center justify-between gap-4">
          <dt className="text-ink/70">Delivery</dt>
          <dd>
            {delivery === 0 ? (
              <span className="text-gold">Free</span>
            ) : (
              formatPkr(delivery)
            )}
          </dd>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gold/20 pt-4">
          <dt className="text-[11px] uppercase tracking-[0.18em] text-gold">Grand total</dt>
          <dd className="font-serif text-2xl text-ink">{formatPkr(total)}</dd>
        </div>
      </dl>
      {reason === "returning_customer" ? (
        <p className="mt-3 text-xs leading-5 text-gold/90">
          Welcome back — delivery is complimentary on this order.
        </p>
      ) : null}
      <p className="mt-4 text-xs leading-5 text-ink/50">
        {freeAbove > 0 ? (
          <>
            Delivery {formatPkr(deliveryFee)} per order · Free at {formatPkr(freeAbove)} and above.
          </>
        ) : (
          <>Delivery is {formatPkr(deliveryFee)} for each order.</>
        )}
        {returningOffer ? (
          <> · Returning customers receive free delivery on their next order.</>
        ) : null}{" "}
        Payment is confirmed manually after your transfer.
      </p>
      {action ? <div className="mt-6">{action}</div> : null}
    </aside>
  );
}
