"use client";

import Link from "next/link";
import { useState } from "react";
import { useCart } from "@/context/CartProvider";
import { useCatalog, useLiveProduct } from "@/context/CatalogProvider";
import { getUseOriginalProductImages } from "@/lib/catalog-store";
import { productImageFitClass } from "@/lib/product-images";
import { listedStockBlock, stockForSize } from "@/lib/inventory";
import { formatPkr } from "@/lib/pricing";
import { DECANT_SIZES, type DecantSize, type Product } from "@/lib/types";

export function ProductDetail({ product: base }: { product: Product }) {
  useCatalog();
  const product = useLiveProduct(base);
  const useOriginal = getUseOriginalProductImages();
  const { addItem } = useCart();
  const [size, setSize] = useState<DecantSize | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [needsSize, setNeedsSize] = useState(false);

  const inventory = listedStockBlock(product, size);
  const sizeLeft = size ? stockForSize(product, size) : 0;
  const maxQty = size ? Math.min(20, sizeLeft) : 1;

  function addToCart() {
    if (!size) {
      setNeedsSize(true);
      return;
    }
    if (sizeLeft < 1) return;
    addItem(product.id, size, Math.min(quantity, sizeLeft));
    setNeedsSize(false);
  }

  return (
    <article className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-24 sm:gap-10 sm:px-5 sm:py-28 md:px-8 lg:grid-cols-2 lg:py-32">
      <div className="surface-card overflow-hidden lg:sticky lg:top-28 lg:self-start">
        <img
          src={product.image}
          alt={`${product.brand} ${product.name}`}
          className={`aspect-[4/5] w-full ${productImageFitClass(useOriginal)}`}
        />
      </div>
      <div className="surface-panel p-6 sm:p-8">
        <nav className="text-[11px] uppercase tracking-[0.2em] text-muted" aria-label="Breadcrumb">
          <Link href="/shop" className="hover:text-gold">
            Shop
          </Link>
          <span className="mx-2 text-gold/40">/</span>
          <span className="text-ink/60">{product.category}</span>
        </nav>
        <p className="eyebrow mt-4">{product.brand}</p>
        <h1 className="title-serif mt-3 text-[clamp(2.5rem,10vw,3.75rem)] leading-none md:text-6xl">
          {product.name}
        </h1>
        <div className="gold-rule mt-5 max-w-xs" />
        <div className="mt-4">
          <p className="text-2xl font-semibold tabular-nums text-ink">{inventory.listed}</p>
          <p className="text-sm font-medium text-gold">
            {inventory.remaining <= 0 ? "Sold out" : `${inventory.remaining} left in stock`}
          </p>
        </div>
        <p className="mt-6 max-w-xl text-base leading-8 text-ink/75">{product.description}</p>

        <fieldset className="mt-8">
          <legend className="text-[11px] uppercase tracking-[0.22em] text-ink/70">
            Choose a decant size
          </legend>
          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3">
            {DECANT_SIZES.map((option) => {
              const selected = size === option;
              const block = listedStockBlock(product, option);
              const left = stockForSize(product, option);
              const soldOut = left < 1;
              return (
                <button
                  key={option}
                  type="button"
                  aria-pressed={selected}
                  disabled={soldOut}
                  onClick={() => {
                    setSize(option);
                    setQuantity(1);
                    setNeedsSize(false);
                  }}
                  className={`flex min-h-14 flex-col items-center justify-center gap-1 rounded-sm border px-2 py-3 text-center transition duration-300 sm:px-4 ${
                    selected ? "border-gold bg-gold text-matte shadow-md" : "border-gold/30 bg-matte/80 hover:border-gold hover:bg-soft"
                  } ${soldOut ? "opacity-45" : ""}`}
                >
                  <span className="font-serif text-xl text-inherit sm:text-2xl">{option}</span>
                  <span className={`text-xs sm:text-sm ${selected ? "text-matte/90" : "text-gold"}`}>
                    {formatPkr(product.sizes[option])}
                  </span>
                  <span
                    className={`text-[11px] font-semibold tabular-nums ${selected ? "text-matte/90" : "text-ink/75"}`}
                  >
                    {block.listed}
                  </span>
                  <span className={`text-[10px] ${selected ? "text-matte/80" : "text-ink/55"}`}>
                    {soldOut ? "Sold out" : `${block.remaining} left`}
                  </span>
                </button>
              );
            })}
          </div>
          {needsSize ? (
            <p className="mt-3 text-sm text-danger">Select a decant size before adding this fragrance.</p>
          ) : (
            <p className="mt-3 text-sm text-ink/55">A size is required before this can be added.</p>
          )}
        </fieldset>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <label className="text-[11px] uppercase tracking-[0.18em] text-ink/60" htmlFor="quantity">
            Quantity
          </label>
          <div className="stepper">
            <button
              type="button"
              className="stepper-btn"
              aria-label="Decrease quantity"
              onClick={() => setQuantity((value) => Math.max(1, value - 1))}
              disabled={!size || maxQty < 1}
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
                setQuantity(Math.max(1, Math.min(maxQty, Math.floor(next))));
              }}
              className="h-11 w-14 bg-transparent text-center text-sm text-ink outline-none"
            />
            <button
              type="button"
              className="stepper-btn"
              aria-label="Increase quantity"
              onClick={() => setQuantity((value) => Math.min(maxQty, value + 1))}
              disabled={!size || quantity >= maxQty}
            >
              +
            </button>
          </div>
        </div>

        {size ? (
          <p className="mt-4 text-xs text-ink/55">
            {sizeLeft > 0 ? `Up to ${sizeLeft} available in ${size}.` : `No ${size} decants left.`}
          </p>
        ) : null}
        <button
          type="button"
          onClick={addToCart}
          className="btn-gold mt-8 w-full md:w-auto"
          disabled={inventory.remaining < 1}
        >
          {inventory.remaining < 1 ? "Sold out" : "Add to Cart"}
        </button>
        <p className="mt-6 text-sm text-ink/55">
          <Link href="/shop" className="link-gold">
            Return to the collection
          </Link>
        </p>
      </div>
    </article>
  );
}
