"use client";

import Link from "next/link";
import { useState } from "react";
import { useCart } from "@/context/CartProvider";
import { useLiveProduct } from "@/context/CatalogProvider";
import { formatPkr } from "@/lib/pricing";
import { DECANT_SIZES, type DecantSize, type Product } from "@/lib/types";

export function ProductDetail({ product: base }: { product: Product }) {
  const product = useLiveProduct(base);
  const { addItem } = useCart();
  const [size, setSize] = useState<DecantSize | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [needsSize, setNeedsSize] = useState(false);

  function addToCart() {
    if (!size) {
      setNeedsSize(true);
      return;
    }
    addItem(product.id, size, quantity);
    setNeedsSize(false);
  }

  return (
    <article className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-24 sm:gap-10 sm:px-5 sm:py-28 md:px-8 lg:grid-cols-2 lg:py-32">
      <div className="border border-gold/15 bg-matte">
        <img
          src={product.image}
          alt={`${product.brand} ${product.name}`}
          className="aspect-[4/5] w-full object-cover"
        />
      </div>
      <div>
        <p className="eyebrow">{product.brand}</p>
        <h1 className="mt-3 font-serif text-[clamp(2.5rem,10vw,3.75rem)] leading-none text-ivory md:text-6xl">
          {product.name}
        </h1>
        <p className="mt-4 text-sm uppercase tracking-[0.22em] text-muted">{product.category}</p>
        <p className="mt-6 max-w-xl text-base leading-8 text-ivory/75">{product.description}</p>

        <fieldset className="mt-8">
          <legend className="text-[11px] uppercase tracking-[0.22em] text-ivory/70">
            Choose a decant size
          </legend>
          <div className="mt-3 grid grid-cols-2 gap-3">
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
                  className={`flex min-h-14 items-center justify-between gap-3 border px-4 py-4 text-left transition duration-300 ${
                    selected ? "border-gold bg-gold/10" : "border-gold/25 hover:border-gold"
                  }`}
                >
                  <span className="font-serif text-2xl text-ivory">{option}</span>
                  <span className="text-sm text-gold">{formatPkr(product.sizes[option])}</span>
                </button>
              );
            })}
          </div>
          {needsSize ? (
            <p className="mt-3 text-sm text-danger">Select a decant size before adding this fragrance.</p>
          ) : (
            <p className="mt-3 text-sm text-ivory/55">A size is required before this can be added.</p>
          )}
        </fieldset>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <label className="text-[11px] uppercase tracking-[0.18em] text-ivory/60" htmlFor="quantity">
            Quantity
          </label>
          <div className="flex border border-gold/30">
            <button
              type="button"
              className="h-11 w-11 text-ivory hover:text-gold"
              aria-label="Decrease quantity"
              onClick={() => setQuantity((value) => Math.max(1, value - 1))}
            >
              −
            </button>
            <input
              id="quantity"
              inputMode="numeric"
              value={quantity}
              onChange={(event) => {
                const next = Number(event.target.value);
                if (!Number.isFinite(next)) return;
                setQuantity(Math.max(1, Math.min(20, Math.floor(next))));
              }}
              className="h-11 w-14 bg-transparent text-center text-sm text-ivory outline-none"
            />
            <button
              type="button"
              className="h-11 w-11 text-ivory hover:text-gold"
              aria-label="Increase quantity"
              onClick={() => setQuantity((value) => Math.min(20, value + 1))}
            >
              +
            </button>
          </div>
        </div>

        <button type="button" onClick={addToCart} className="btn-gold mt-8 w-full md:w-auto">
          Add to Cart
        </button>
        <p className="mt-6 text-sm text-ivory/55">
          <Link href="/shop" className="text-gold hover:text-ivory">
            Return to the collection
          </Link>
        </p>
      </div>
    </article>
  );
}
