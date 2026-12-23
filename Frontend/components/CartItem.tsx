"use client";

import { Trash2 } from "lucide-react";
import Link from "next/link";
import { useCart } from "@/context/CartProvider";
import { useCatalog } from "@/context/CatalogProvider";
import type { ResolvedLine } from "@/lib/cart";
import { getUseOriginalProductImages } from "@/lib/catalog-store";
import { productImageFitClass } from "@/lib/product-images";
import { formatPkr } from "@/lib/pricing";

export function CartItem({ line }: { line: ResolvedLine }) {
  useCatalog();
  const { setQuantity, removeItem } = useCart();
  const { product, size, quantity, unitPrice, lineTotal } = line;
  const useOriginal = getUseOriginalProductImages();

  return (
    <article className="grid grid-cols-[88px_minmax(0,1fr)] gap-3 border-b border-gold/15 py-6 sm:grid-cols-[120px_minmax(0,1fr)_auto] sm:gap-4">
      <Link
        href={`/product/${product.slug}`}
        className="block overflow-hidden rounded-sm border border-gold/20 bg-soft shadow-sm"
      >
        <img
          src={product.image}
          alt=""
          className={`aspect-[4/5] w-full ${productImageFitClass(useOriginal)}`}
        />
      </Link>
      <div>
        <p className="text-[11px] uppercase tracking-[0.22em] text-muted">{product.brand}</p>
        <h2 className="title-serif mt-1 text-2xl">
          <Link href={`/product/${product.slug}`} className="hover:text-gold">
            {product.name}
          </Link>
        </h2>
        <p className="mt-2 text-sm text-ink/70">Decant size {size}</p>
        <p className="mt-1 text-sm text-ink/70">Unit price {formatPkr(unitPrice)}</p>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <div className="stepper">
            <button
              type="button"
              className="stepper-btn h-10 w-10 disabled:text-ink/25"
              aria-label={`Decrease quantity of ${product.name}`}
              disabled={quantity <= 1}
              onClick={() => setQuantity(product.id, size, quantity - 1)}
            >
              −
            </button>
            <span className="flex h-10 w-10 items-center justify-center text-sm">{quantity}</span>
            <button
              type="button"
              className="stepper-btn h-10 w-10"
              aria-label={`Increase quantity of ${product.name}`}
              onClick={() => setQuantity(product.id, size, quantity + 1)}
            >
              +
            </button>
          </div>
          <button
            type="button"
            onClick={() => removeItem(product.id, size)}
            className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.16em] text-ink/60 hover:text-gold"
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
