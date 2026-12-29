"use client";

import Link from "next/link";
import { useCatalog } from "@/context/CatalogProvider";
import { getUseOriginalProductImages } from "@/lib/catalog-store";
import { productImageFitClass } from "@/lib/product-images";
import type { Category } from "@/config/site";

const tiles: { title: string; href: string; category: Category }[] = [
  { title: "Men's Fragrances", href: "/shop?category=Men", category: "Men" },
  { title: "Women's Fragrances", href: "/shop?category=Women", category: "Women" },
  { title: "Unisex Fragrances", href: "/shop?category=Unisex", category: "Unisex" },
];

const fallbacks: Record<Category, string> = {
  Men: "/images/products/original/afnan-9pm.jpg",
  Women: "/images/products/original/lattafa-yara.jpg",
  Unisex: "/images/products/original/lattafa-khamrah-qahwa.jpg",
};

export function HomeCollections() {
  const { products } = useCatalog();
  const useOriginal = getUseOriginalProductImages();

  return (
    <div className="mt-10 grid gap-5 md:grid-cols-3">
      {tiles.map((tile) => {
        const image =
          products.find((product) => product.category === tile.category)?.image ??
          fallbacks[tile.category];
        return (
          <Link
            key={tile.title}
            href={tile.href}
            className="group surface-card relative flex min-h-60 items-end sm:min-h-80"
          >
            <img
              src={image}
              alt={`${tile.title} at RAHZAR Perfumes`}
              className={`absolute inset-0 h-full w-full transition duration-700 group-hover:scale-110 ${productImageFitClass(useOriginal)}`}
            />
            <span className="absolute inset-0 bg-gradient-to-t from-gold-deep/90 via-ink/20 to-gold/10 opacity-95 transition duration-500 group-hover:opacity-100" />
            <span className="relative w-full p-6">
              <span className="font-serif text-3xl text-matte transition duration-300 group-hover:text-gold-light sm:text-4xl">
                {tile.title}
              </span>
              <span className="mt-2 block text-[11px] tracking-[0.2em] text-matte/80 uppercase">
                Explore →
              </span>
            </span>
          </Link>
        );
      })}
    </div>
  );
}