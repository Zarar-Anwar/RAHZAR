"use client";

import Link from "next/link";
import { ProductCard } from "@/components/ProductCard";
import { useCatalog } from "@/context/CatalogProvider";

export function HomeFeatured() {
  const { products } = useCatalog();
  const featured = products.filter((product) => product.featured);

  return (
    <section className="border-y border-gold/15 bg-matte">
      <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-5 sm:py-20 md:px-8">
        <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow">Best sellers</p>
            <h2 className="mt-3 font-serif text-[clamp(2.25rem,8vw,3rem)] text-ivory">Chosen decants</h2>
          </div>
          <Link href="/shop" className="text-[11px] uppercase tracking-[0.2em] text-gold">
            View all
          </Link>
        </div>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {featured.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
}