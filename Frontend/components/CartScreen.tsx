"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CartItem } from "@/components/CartItem";
import { OrderSummary } from "@/components/OrderSummary";
import { PageIntro } from "@/components/PageIntro";
import { useCart } from "@/context/CartProvider";
import { useCatalog } from "@/context/CatalogProvider";
import { getAcceptingOrders } from "@/lib/catalog-store";
import { resolveCart } from "@/lib/cart";
import { getRememberedPhones } from "@/lib/customer-memory";

export function CartScreen() {
  const { items, ready } = useCart();
  useCatalog();
  const { lines, missing, subtotal } = resolveCart(items);
  const acceptingOrders = getAcceptingOrders();
  const [phones, setPhones] = useState({ mobile: "", whatsapp: "" });

  useEffect(() => {
    setPhones(getRememberedPhones());
  }, []);

  return (
    <>
      <PageIntro
        eyebrow="Your selection"
        title="Cart"
        text="Review each decant, then continue to checkout. Delivery is added once per order."
      />
      <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-5 md:px-8">
        {!ready ? (
          <p className="text-sm text-ink/60">Opening your cart…</p>
        ) : lines.length === 0 && missing.length === 0 ? (
          <div className="empty-state">
            <p className="title-serif text-4xl">Your cart is empty</p>
            <p className="mt-3 text-sm text-ink/65">Choose a fragrance and a decant size to begin.</p>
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
                <p key={`${item.productId}-${item.size}`} className="py-4 text-sm text-ink/60">
                  One saved item is no longer in the catalogue and was left out of the total.
                </p>
              ))}
            </div>
            <OrderSummary
              subtotal={subtotal}
              mobile={phones.mobile}
              whatsapp={phones.whatsapp}
              action={
                acceptingOrders ? (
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
