"use client";

import Link from "next/link";
import { useState } from "react";
import { useCart } from "@/context/CartProvider";
import { useCatalog, useLiveProduct } from "@/context/CatalogProvider";
import { getUseOriginalProductImages } from "@/lib/catalog-store";
import { productImageFitClass } from "@/lib/product-images";
import { DECANT_SIZES, type DecantSize, type Product } from "@/lib/types";
import { formatPkr, fromPrice } from "@/lib/pricing";

export function ProductCard({ product: base }: { product: Product }) {
  useCatalog();
  const product = useLiveProduct(base);
  const useOriginal = getUseOriginalProductImages();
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
    <article className="surface-card group flex h-full flex-col">
      <Link
        href={`/product/${product.slug}`}
        className="relative block overflow-hidden bg-gradient-to-br from-soft via-matte to-blush/40"
      >
        <img
          src={product.image}
          alt={`${product.brand} ${product.name}`}
          className={`aspect-[4/5] w-full transition duration-700 group-hover:scale-105 ${productImageFitClass(useOriginal)}`}
        />
        <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-gold/10 via-transparent to-transparent opacity-0 transition duration-500 group-hover:opacity-100" />
        <span className="absolute top-3 left-3 rounded-full border border-gold/30 bg-matte/90 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.16em] text-ink/75 backdrop-blur-sm">
          {product.category}
        </span>
        {product.featured ? (
          <span className="absolute top-3 right-3 badge-soft bg-gold/15 text-gold">Featured</span>
        ) : null}
      </Link>
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <p className="text-[11px] uppercase tracking-[0.28em] text-muted">{product.brand}</p>
        <h3 className="title-serif mt-2 text-[1.75rem] leading-tight">{product.name}</h3>
        <p className="mt-3 text-base font-medium text-gold">
          {size ? formatPkr(product.sizes[size]) : `From ${formatPkr(fromPrice(product))}`}
        </p>

        <fieldset className="mt-4">
          <legend className="text-[11px] uppercase tracking-[0.18em] text-ink/55">
            Decant size
          </legend>
          <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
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
                  className={`size-pill ${selected ? "size-pill-active" : ""}`}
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
