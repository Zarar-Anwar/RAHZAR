"use client";

import { Check, Copy } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { siteConfig } from "@/config/site";
import { formatPkr } from "@/lib/pricing";
import type { PendingOrder } from "@/lib/types";

const accountRows = [
  { label: "Bank Name", value: siteConfig.bank.name },
  { label: "Account Title", value: siteConfig.bank.accountTitle },
  { label: "Account Number", value: siteConfig.bank.accountNumber },
  { label: "IBAN", value: siteConfig.bank.iban },
] as const;

export function PaymentInstructions({ order }: { order: PendingOrder }) {
  const router = useRouter();
  const [thanksOpen, setThanksOpen] = useState(false);

  function completeOrder() {
    if (!siteConfig.acceptingOrders || thanksOpen) return;
    setThanksOpen(true);
    window.setTimeout(() => {
      router.push("/shop");
    }, 1800);
  }

  return (
    <div className="grid gap-10 lg:grid-cols-[1.15fr_0.85fr]">
      <section>
        <p className="eyebrow">Order {order.reference}</p>
        <p className="mt-4 max-w-xl text-sm leading-7 text-ivory/75">
          Your order has been received. Please transfer the payable amount to the account below.
        </p>
        <p className="mt-4 inline-flex border border-gold/40 px-3 py-1 text-[11px] uppercase tracking-[0.18em] text-gold">
          Awaiting manual verification
        </p>

        <dl className="mt-8 divide-y divide-gold/15 border border-gold/20">
          {accountRows.map((row) => (
            <div key={row.label} className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <dt className="text-[11px] uppercase tracking-[0.18em] text-ivory/50">{row.label}</dt>
                <dd className="mt-1 text-sm break-all text-ivory">{row.value}</dd>
              </div>
              <CopyButton value={row.value} label={`Copy ${row.label}`} />
            </div>
          ))}
        </dl>
        <p className="mt-4 border border-[#ff5a5a]/70 bg-[#ff5a5a]/10 px-4 py-4 text-sm leading-7 text-[#ff5a5a]">
          After payment, send your payment screenshot to us on WhatsApp.
        </p>
        <button
          type="button"
          onClick={completeOrder}
          className="btn-gold mt-6 w-full"
          disabled={!siteConfig.acceptingOrders}
        >
          Complete
        </button>
        <p className="mt-4 text-sm leading-7 text-ivory/60">
          Your order will be verified manually. Once your payment is confirmed, your order will be
          processed and shipped.
        </p>
      </section>

      <aside className="border border-gold/20 bg-matte p-6">
        <h3 className="font-serif text-3xl text-ivory">Order summary</h3>
        <ul className="mt-6 space-y-4 text-sm">
          {order.items.map((item) => (
            <li key={`${item.productId}-${item.size}`} className="flex justify-between gap-4">
              <span className="min-w-0">
                {item.name}
                <span className="block text-ivory/55">
                  {item.brand} · {item.size} × {item.quantity}
                </span>
              </span>
              <span className="shrink-0 text-gold">{formatPkr(item.lineTotal)}</span>
            </li>
          ))}
        </ul>
        <dl className="mt-6 space-y-3 border-t border-gold/20 pt-4 text-sm">
          <div className="flex justify-between">
            <dt className="text-ivory/70">Subtotal</dt>
            <dd>{formatPkr(order.subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-ivory/70">Delivery</dt>
            <dd>{formatPkr(order.delivery)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-gold">Total payable</dt>
            <dd className="font-serif text-2xl text-ivory">{formatPkr(order.total)}</dd>
          </div>
        </dl>
        <div className="mt-6 space-y-1 border-t border-gold/20 pt-4 text-sm text-ivory/75">
          <p className="text-[11px] uppercase tracking-[0.18em] text-ivory/45">Customer</p>
          <p>{order.customer.fullName}</p>
          <p>{order.customer.mobile}</p>
          <p>WhatsApp {order.customer.whatsapp}</p>
          <p>{order.customer.address}</p>
          <p>{order.customer.city}</p>
          {order.customer.notes ? <p>Notes: {order.customer.notes}</p> : null}
        </div>
      </aside>
      {thanksOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="order-thanks-title"
          className="fixed inset-0 z-[80] flex items-center justify-center bg-ink/85 px-5"
        >
          <div className="w-full max-w-md border border-gold/30 bg-matte px-8 py-12 text-center">
            <p className="eyebrow">Order received</p>
            <h2 id="order-thanks-title" className="mt-3 font-serif text-5xl text-ivory">
              Thank you
            </h2>
            <p className="mt-4 text-sm leading-7 text-ivory/75">
              Thank you for choosing RAHZAR. Taking you back to the shop.
            </p>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function CopyButton({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      const area = document.createElement("textarea");
      area.value = value;
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      area.remove();
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  }

  return (
    <button
      type="button"
      onClick={copy}
      aria-label={label}
      className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 self-start border border-gold/40 px-3 py-2 text-[11px] uppercase tracking-[0.16em] text-ivory transition duration-300 hover:border-gold hover:text-gold"
    >
      {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
      {copied ? "Copied" : "Copy"}
    </button>
  );
}
