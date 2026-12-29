"use client";

import Link from "next/link";
import { useState } from "react";
import { ProductReviews } from "@/components/ProductReviews";
import { RatingSummary } from "@/components/RatingStars";
import { SizeStock } from "@/components/SizeStock";
import { useCart } from "@/context/CartProvider";
import { useCatalog, useLiveProduct } from "@/context/CatalogProvider";
import { useProductRating } from "@/context/ReviewsProvider";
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
  const rating = useProductRating(product.id);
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
    <>
    <article className="mx-auto grid w-full max-w-6xl gap-8 px-4 pt-24 pb-12 sm:gap-10 sm:px-5 sm:pt-28 md:px-8 lg:grid-cols-2">
      <div className="surface-card overflow-hidden lg:sticky lg:top-28 lg:self-start">
        <img
          src={product.image}
          alt={`${product.brand} ${product.name} perfume from RAHZAR Perfumes`}
          className={`aspect-[4/5] w-full ${productImageFitClass(useOriginal)}`}
        />
      </div>
      <div className="surface-panel p-6 sm:p-8">
        <nav className="text-[11px] uppercase tracking-[0.2em] text-muted" aria-label="Breadcrumb">
          <Link href="/shop" className="hover:text-gold">
            Shop perfumes
          </Link>
          <span className="mx-2 text-gold/40">/</span>
          <span className="text-ink/60">{product.category}</span>
        </nav>
        <p className="eyebrow mt-4">{product.brand} perfume</p>
        <h1 className="title-serif mt-3 text-[clamp(2.2rem,8vw,3.4rem)] leading-none md:text-5xl">
          {product.brand} {product.name}
        </h1>
        {rating && rating.reviewCount > 0 ? (
          <a href="#reviews" className="mt-4 inline-flex w-fit items-center hover:opacity-80">
            <RatingSummary
              averageRating={rating.averageRating}
              reviewCount={rating.reviewCount}
              size="md"
            />
          </a>
        ) : null}
        <div className="gold-rule mt-5 max-w-xs" />
        <p className="mt-6 max-w-xl text-base leading-8 text-ink/75">{product.description}</p>

        <fieldset className="mt-8">
          <legend className="text-sm font-medium uppercase tracking-[0.18em] text-ink/75">
            Choose a decant size
          </legend>
          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3">
            {DECANT_SIZES.filter((option) => product.sizes[option] > 0).map((option) => {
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
                  className={`flex min-h-[6.5rem] flex-col items-center justify-center gap-1 rounded-sm border px-2 py-3 text-center transition duration-300 sm:px-4 ${
                    selected ? "border-gold bg-gold text-matte shadow-md" : "border-gold/30 bg-matte/80 hover:border-gold hover:bg-soft"
                  } ${soldOut ? "opacity-45" : ""}`}
                >
                  <span className="font-serif text-2xl text-inherit sm:text-3xl">{option}</span>
                  <span className={`text-sm sm:text-base ${selected ? "text-matte/90" : "text-gold"}`}>
                    {formatPkr(product.sizes[option])}
                  </span>
                  <SizeStock listed={block.listed} remaining={block.remaining} selected={selected} />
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
    <ProductReviews productId={product.id} productName={product.name} />
    </>
  );
}
