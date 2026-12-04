"use client";

import Link from "next/link";
import { CheckoutForm } from "@/components/CheckoutForm";
import { OrderSummary } from "@/components/OrderSummary";
import { PageIntro } from "@/components/PageIntro";
import { useCart } from "@/context/CartProvider";
import { resolveCart } from "@/lib/cart";
import { formatPkr } from "@/lib/pricing";

export function CheckoutScreen() {
  const { items, ready } = useCart();
  const { lines, subtotal } = resolveCart(items);

  return (
    <>
      <PageIntro
        eyebrow="Bank transfer"
        title="Checkout"
        text="Share your delivery details. Payment is made by manual bank transfer, then verified on WhatsApp."
      />
      <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-5 md:px-8">
        {!ready ? (
          <p className="text-sm text-ivory/60">Preparing checkout…</p>
        ) : lines.length === 0 ? (
          <div className="border border-gold/20 px-6 py-16 text-center">
            <p className="font-serif text-4xl text-ivory">Nothing to check out</p>
            <p className="mt-3 text-sm text-ivory/65">Add a fragrance before entering delivery details.</p>
            <Link href="/shop" className="btn-gold mt-8">
              Shop the collection
            </Link>
          </div>
        ) : (
          <div className="grid gap-10 lg:grid-cols-[1.15fr_0.85fr]">
            <section>
              <h2 className="font-serif text-3xl text-ivory">Delivery details</h2>
              <div className="mt-6">
                <CheckoutForm />
              </div>
            </section>
            <div className="space-y-4">
              <ul className="border border-gold/15 p-5 text-sm">
                {lines.map((line) => (
                  <li key={`${line.product.id}-${line.size}`} className="flex justify-between gap-4 py-2">
                    <span className="min-w-0">
                      {line.product.name}
                      <span className="block text-ivory/55">
                        {line.size} × {line.quantity}
                      </span>
                    </span>
                    <span className="shrink-0 text-gold">{formatPkr(line.lineTotal)}</span>
                  </li>
                ))}
              </ul>
              <OrderSummary subtotal={subtotal} />
            </div>
          </div>
        )}
      </div>
    </>
  );
}
