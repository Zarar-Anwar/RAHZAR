"use client";

import { Check, Copy } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { siteConfig } from "@/config/site";
import { useCatalog } from "@/context/CatalogProvider";
import { getAcceptingOrders } from "@/lib/catalog-store";
import { formatPkr } from "@/lib/pricing";
import type { PendingOrder } from "@/lib/types";

const accountRows = [
  { label: "Bank Name", value: siteConfig.bank.name },
  { label: "Account Title", value: siteConfig.bank.accountTitle },
  { label: "Account Number", value: siteConfig.bank.accountNumber },
  { label: "IBAN", value: siteConfig.bank.iban },
].filter((row) => row.value && !row.value.includes("["));

export function PaymentInstructions({ order }: { order: PendingOrder }) {
  const router = useRouter();
  useCatalog();
  const acceptingOrders = getAcceptingOrders();
  const [thanksOpen, setThanksOpen] = useState(false);

  function completeOrder() {
    if (!getAcceptingOrders() || thanksOpen) return;
    setThanksOpen(true);
    window.setTimeout(() => {
      router.push("/shop");
    }, 1800);
  }

  return (
    <div className="grid gap-10 lg:grid-cols-[1.15fr_0.85fr]">
      <section>
        <p className="eyebrow">Order {order.reference}</p>
        <p className="mt-4 max-w-xl text-sm leading-7 text-ink/75">
          Your order has been received. Please transfer the payable amount to the account below.
        </p>
        <p className="badge-soft mt-4">Awaiting manual verification</p>

        <dl className="surface-panel mt-8 divide-y divide-gold/15">
          {accountRows.map((row) => (
            <div key={row.label} className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <dt className="text-[11px] uppercase tracking-[0.18em] text-ink/50">{row.label}</dt>
                <dd className="mt-1 text-sm break-all text-ink">{row.value}</dd>
              </div>
              <CopyButton value={row.value} label={`Copy ${row.label}`} />
            </div>
          ))}
        </dl>
        <p className="alert-warm mt-4">
          <span className="font-medium text-gold">WhatsApp:</span> After payment, send your transfer
          screenshot so we can verify and ship.
        </p>
        <button
          type="button"
          onClick={completeOrder}
          className="btn-gold mt-6 w-full"
          disabled={!acceptingOrders}
        >
          Complete
        </button>
        <p className="mt-4 text-sm leading-7 text-ink/60">
          Your order will be verified manually. Once your payment is confirmed, your order will be
          processed and shipped.
        </p>
      </section>

      <aside className="surface-panel sticky top-28 p-6 lg:p-7">
        <p className="eyebrow">Receipt</p>
        <h3 className="title-serif mt-3 text-3xl">Order summary</h3>
        <div className="gold-rule mt-4 max-w-[8rem]" />
        <ul className="mt-6 space-y-4 text-sm">
          {order.items.map((item) => (
            <li key={`${item.productId}-${item.size}`} className="flex justify-between gap-4">
              <span className="min-w-0">
                {item.name}
                <span className="block text-ink/55">
                  {item.brand} · {item.size} × {item.quantity}
                </span>
              </span>
              <span className="shrink-0 text-gold">{formatPkr(item.lineTotal)}</span>
            </li>
          ))}
        </ul>
        <dl className="mt-6 space-y-3 border-t border-gold/20 pt-4 text-sm">
          <div className="flex justify-between">
            <dt className="text-ink/70">Subtotal</dt>
            <dd>{formatPkr(order.subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-ink/70">Delivery</dt>
            <dd>{formatPkr(order.delivery)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-gold">Total payable</dt>
            <dd className="font-serif text-2xl text-ink">{formatPkr(order.total)}</dd>
          </div>
        </dl>
        <div className="mt-6 space-y-1 border-t border-gold/20 pt-4 text-sm text-ink/75">
          <p className="text-[11px] uppercase tracking-[0.18em] text-ink/45">Customer</p>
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
          className="fixed inset-0 z-[80] flex items-center justify-center bg-ink/35 px-5 backdrop-blur-md"
        >
          <div className="modal-card">
            <p className="eyebrow">Order received</p>
            <h2 id="order-thanks-title" className="title-serif mt-3 text-5xl">
              Thank you
            </h2>
            <p className="mt-4 text-sm leading-7 text-ink/75">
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
      className="btn-line min-h-10 shrink-0 self-start px-3 py-2 text-[10px]"
    >
      {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
      {copied ? "Copied" : "Copy"}
    </button>
  );
}
