import { siteConfig } from "@/config/site";
import { formatPkr, orderTotals } from "@/lib/pricing";
import type { ReactNode } from "react";

export function OrderSummary({
  subtotal,
  action,
}: {
  subtotal: number;
  action?: ReactNode;
}) {
  const totals = orderTotals(subtotal);

  return (
    <aside className="border border-gold/20 bg-matte p-6">
      <h2 className="font-serif text-3xl text-ivory">Order summary</h2>
      <dl className="mt-6 space-y-4 text-sm">
        <div className="flex items-center justify-between gap-4">
          <dt className="text-ivory/70">Subtotal</dt>
          <dd>{formatPkr(totals.subtotal)}</dd>
        </div>
        <div className="flex items-center justify-between gap-4">
          <dt className="text-ivory/70">Delivery</dt>
          <dd>{formatPkr(totals.delivery)}</dd>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gold/20 pt-4">
          <dt className="text-[11px] uppercase tracking-[0.18em] text-gold">Grand total</dt>
          <dd className="font-serif text-2xl text-ivory">{formatPkr(totals.total)}</dd>
        </div>
      </dl>
      <p className="mt-4 text-xs leading-5 text-ivory/50">
        Delivery is {formatPkr(siteConfig.deliveryCharge)} for each order. Payment is confirmed
        manually after your transfer.
      </p>
      {action ? <div className="mt-6">{action}</div> : null}
    </aside>
  );
}
