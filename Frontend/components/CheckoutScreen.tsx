"use client";

import Link from "next/link";
import { useState } from "react";
import { CheckoutForm } from "@/components/CheckoutForm";
import { OrderSummary } from "@/components/OrderSummary";
import { PageIntro } from "@/components/PageIntro";
import { useCart } from "@/context/CartProvider";
import { resolveCart } from "@/lib/cart";
import { formatPkr } from "@/lib/pricing";

export function CheckoutScreen() {
  const { items, ready } = useCart();
  const { lines, subtotal } = resolveCart(items);
  const [phones, setPhones] = useState({ mobile: "", whatsapp: "" });

  return (
    <>
      <PageIntro
        eyebrow="Bank transfer"
        title="Checkout"
        text="Share your delivery details. Payment is made by manual bank transfer, then verified on WhatsApp."
      />
      <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-5 md:px-8">
        {!ready ? (
          <p className="text-sm text-ink/60">Preparing checkout…</p>
        ) : lines.length === 0 ? (
          <div className="empty-state">
            <p className="title-serif text-4xl">Nothing to check out</p>
            <p className="mt-3 text-sm text-ink/65">Add a fragrance before entering delivery details.</p>
            <Link href="/shop" className="btn-gold mt-8">
              Shop the collection
            </Link>
          </div>
        ) : (
          <div className="grid gap-10 lg:grid-cols-[1.15fr_0.85fr]">
            <section className="surface-panel p-6 sm:p-8">
              <p className="eyebrow">Your details</p>
              <h2 className="title-serif mt-3 text-3xl">Delivery</h2>
              <div className="gold-rule mt-4 max-w-[8rem]" />
              <div className="mt-6">
                <CheckoutForm
                  onPhonesChange={(mobile, whatsapp) => setPhones({ mobile, whatsapp })}
                />
              </div>
            </section>
            <div className="space-y-4">
              <ul className="surface-panel divide-y divide-gold/15 p-5 text-sm">
                {lines.map((line) => (
                  <li
                    key={`${line.product.id}-${line.size}`}
                    className="flex justify-between gap-4 py-3 first:pt-0 last:pb-0"
                  >
                    <span className="min-w-0">
                      {line.product.name}
                      <span className="block text-ink/55">
                        {line.size} × {line.quantity}
                      </span>
                    </span>
                    <span className="shrink-0 text-gold">{formatPkr(line.lineTotal)}</span>
                  </li>
                ))}
              </ul>
              <OrderSummary
                subtotal={subtotal}
                mobile={phones.mobile}
                whatsapp={phones.whatsapp}
              />
            </div>
          </div>
        )}
      </div>
    </>
  );
}
