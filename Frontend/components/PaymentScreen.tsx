"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { PageIntro } from "@/components/PageIntro";
import { PaymentInstructions } from "@/components/PaymentInstructions";
import { readPendingOrder } from "@/lib/order";
import type { PendingOrder } from "@/lib/types";

export function PaymentScreen() {
  const [order, setOrder] = useState<PendingOrder | null | undefined>(undefined);

  useEffect(() => {
    setOrder(readPendingOrder());
  }, []);

  return (
    <>
      <PageIntro
        eyebrow="Order received"
        title="Thank you"
        text="Transfer the payable amount to the account below. After payment, send your screenshot on WhatsApp."
      />
      <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-5 md:px-8">
        {order === undefined ? (
          <p className="text-sm text-ink/60">Loading your order…</p>
        ) : order === null ? (
          <div className="empty-state">
            <p className="title-serif text-4xl">No order is waiting</p>
            <p className="mt-3 text-sm text-ink/65">
              Complete checkout to receive bank details for this browser session.
            </p>
            <Link href="/shop" className="btn-gold mt-8">
              Shop the collection
            </Link>
          </div>
        ) : (
          <PaymentInstructions order={order} />
        )}
      </div>
    </>
  );
}
