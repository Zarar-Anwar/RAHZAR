"use client";

import { Trash2 } from "lucide-react";
import Link from "next/link";
import { useCart } from "@/context/CartProvider";
import type { ResolvedLine } from "@/lib/cart";
import { formatPkr } from "@/lib/pricing";

export function CartItem({ line }: { line: ResolvedLine }) {
  const { setQuantity, removeItem } = useCart();
  const { product, size, quantity, unitPrice, lineTotal } = line;

  return (
    <article className="grid grid-cols-[88px_minmax(0,1fr)] gap-3 border-b border-gold/15 py-6 sm:grid-cols-[120px_minmax(0,1fr)_auto] sm:gap-4">
      <Link href={`/product/${product.slug}`} className="block border border-gold/15 bg-matte">
        <img src={product.image} alt="" className="aspect-[4/5] w-full object-cover" />
      </Link>
      <div>
        <p className="text-[11px] uppercase tracking-[0.22em] text-muted">{product.brand}</p>
        <h2 className="mt-1 font-serif text-2xl text-ivory">
          <Link href={`/product/${product.slug}`} className="hover:text-gold">
            {product.name}
          </Link>
        </h2>
        <p className="mt-2 text-sm text-ivory/70">Decant size {size}</p>
        <p className="mt-1 text-sm text-ivory/70">Unit price {formatPkr(unitPrice)}</p>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <div className="flex border border-gold/30">
            <button
              type="button"
              className="h-10 w-10 text-ivory hover:text-gold disabled:text-ivory/25"
              aria-label={`Decrease quantity of ${product.name}`}
              disabled={quantity <= 1}
              onClick={() => setQuantity(product.id, size, quantity - 1)}
            >
              −
            </button>
            <span className="flex h-10 w-10 items-center justify-center text-sm">{quantity}</span>
            <button
              type="button"
              className="h-10 w-10 text-ivory hover:text-gold"
              aria-label={`Increase quantity of ${product.name}`}
              onClick={() => setQuantity(product.id, size, quantity + 1)}
            >
              +
            </button>
          </div>
          <button
            type="button"
            onClick={() => removeItem(product.id, size)}
            className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.16em] text-ivory/60 hover:text-gold"
          >
            <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
            Remove
          </button>
        </div>
      </div>
      <p className="col-span-2 text-right text-sm text-gold sm:col-span-1 sm:self-start">
        {formatPkr(lineTotal)}
      </p>
    </article>
  );
}
