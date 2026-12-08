"use client";

import Link from "next/link";
import { CartItem } from "@/components/CartItem";
import { OrderSummary } from "@/components/OrderSummary";
import { PageIntro } from "@/components/PageIntro";
import { siteConfig } from "@/config/site";
import { useCart } from "@/context/CartProvider";
import { resolveCart } from "@/lib/cart";

export function CartScreen() {
  const { items, ready } = useCart();
  const { lines, missing, subtotal } = resolveCart(items);

  return (
    <>
      <PageIntro
        eyebrow="Your selection"
        title="Cart"
        text="Review each decant, then continue to checkout. Delivery is added once per order."
      />
      <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-5 md:px-8">
        {!ready ? (
          <p className="text-sm text-ivory/60">Opening your cart…</p>
        ) : lines.length === 0 && missing.length === 0 ? (
          <div className="border border-gold/20 px-6 py-16 text-center">
            <p className="font-serif text-4xl text-ivory">Your cart is empty</p>
            <p className="mt-3 text-sm text-ivory/65">Choose a fragrance and a decant size to begin.</p>
            <Link href="/shop" className="btn-gold mt-8">
              Shop the collection
            </Link>
          </div>
        ) : (
          <div className="grid gap-10 lg:grid-cols-[1.4fr_0.8fr]">
            <div>
              {lines.map((line) => (
                <CartItem key={`${line.product.id}-${line.size}`} line={line} />
              ))}
              {missing.map((item) => (
                <p key={`${item.productId}-${item.size}`} className="py-4 text-sm text-ivory/60">
                  One saved item is no longer in the catalogue and was left out of the total.
                </p>
              ))}
            </div>
            <OrderSummary
              subtotal={subtotal}
              action={
                siteConfig.acceptingOrders ? (
                  <Link href="/checkout" className="btn-gold w-full">
                    Proceed to Checkout
                  </Link>
                ) : (
                  <button type="button" className="btn-gold w-full" disabled>
                    Proceed to Checkout
                  </button>
                )
              }
            />
          </div>
        )}
      </div>
    </>
  );
}
