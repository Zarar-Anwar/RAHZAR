"use client";

import Link from "next/link";
import { useState } from "react";
import { useCart } from "@/context/CartProvider";
import { useLiveProduct } from "@/context/CatalogProvider";
import { DECANT_SIZES, type DecantSize, type Product } from "@/lib/types";
import { formatPkr, fromPrice } from "@/lib/pricing";

export function ProductCard({ product: base }: { product: Product }) {
  const product = useLiveProduct(base);
  const { addItem } = useCart();
  const [size, setSize] = useState<DecantSize | null>(null);
  const [needsSize, setNeedsSize] = useState(false);

  function addToCart() {
    if (!size) {
      setNeedsSize(true);
      return;
    }
    addItem(product.id, size, 1);
    setNeedsSize(false);
  }

  return (
    <article className="flex h-full flex-col border border-gold/15 bg-matte transition duration-300 hover:border-gold/50">
      <Link href={`/product/${product.slug}`} className="block bg-ink">
        <img
          src={product.image}
          alt={`${product.brand} ${product.name}`}
          className="aspect-[4/5] w-full object-cover"
        />
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <p className="text-[11px] uppercase tracking-[0.28em] text-muted">{product.brand}</p>
        <h3 className="mt-2 font-serif text-[1.7rem] leading-tight text-ivory">{product.name}</h3>
        <p className="mt-2 text-sm text-ivory/60">{product.category}</p>
        <p className="mt-3 text-sm text-gold">
          {size ? formatPkr(product.sizes[size]) : `From ${formatPkr(fromPrice(product))}`}
        </p>

        <fieldset className="mt-4">
          <legend className="text-[11px] uppercase tracking-[0.18em] text-ivory/55">
            Decant size
          </legend>
          <div className="mt-2 grid grid-cols-4 gap-2">
            {DECANT_SIZES.map((option) => {
              const selected = size === option;
              return (
                <button
                  key={option}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => {
                    setSize(option);
                    setNeedsSize(false);
                  }}
                  className={`min-h-11 border px-1 py-2 text-center text-[11px] leading-4 tracking-[0.04em] transition duration-300 ${
                    selected
                      ? "border-gold bg-gold text-ink"
                      : "border-gold/25 text-ivory hover:border-gold"
                  }`}
                >
                  <span className="block">{option}</span>
                  <span className="block">{formatPkr(product.sizes[option])}</span>
                </button>
              );
            })}
          </div>
          {needsSize ? (
            <p className="mt-2 text-xs text-danger">Select a decant size to continue.</p>
          ) : null}
        </fieldset>

        <div className="mt-5 flex flex-col gap-2 sm:flex-row">
          <Link href={`/product/${product.slug}`} className="btn-line flex-1 px-3">
            View Details
          </Link>
          <button type="button" onClick={addToCart} className="btn-gold flex-1 px-3">
            Add to Cart
          </button>
        </div>
      </div>
    </article>
  );
}
