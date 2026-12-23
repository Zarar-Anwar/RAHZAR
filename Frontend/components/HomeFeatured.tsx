"use client";

import Link from "next/link";
import { ProductCard } from "@/components/ProductCard";
import { useCatalog } from "@/context/CatalogProvider";

export function HomeFeatured() {
  const { products } = useCatalog();
  const featured = products.filter((product) => product.featured);

  return (
    <section className="section-glow relative border-y border-gold/25">
      <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-5 sm:py-20 md:px-8">
        <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow">Best sellers</p>
            <h2 className="title-serif mt-4 text-[clamp(2.25rem,8vw,3rem)]">Chosen decants</h2>
            <p className="section-intro mt-3">House favourites from 5ml decants up to full 100ml.</p>
          </div>
          <Link href="/shop" className="btn-line px-5 py-2.5 text-[10px]">
            View all
          </Link>
        </div>
        <div className="stagger-grid mt-10 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {featured.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
}