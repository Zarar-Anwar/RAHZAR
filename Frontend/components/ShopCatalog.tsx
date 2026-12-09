"use client";

import { Search } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { ProductGrid } from "@/components/ProductGrid";
import { siteConfig, type Category } from "@/config/site";
import { useCatalog } from "@/context/CatalogProvider";
import { fromPrice } from "@/lib/pricing";

type SortKey = "featured" | "price-asc" | "price-desc" | "name";

function isCategory(value: string | null): value is Category {
  return value === "Men" || value === "Women" || value === "Unisex";
}

export function ShopCatalog() {
  const { products } = useCatalog();
  const params = useSearchParams();
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [brand, setBrand] = useState("All");
  const [category, setCategory] = useState<Category | "All">(
    isCategory(params.get("category")) ? (params.get("category") as Category) : "All",
  );
  const [sort, setSort] = useState<SortKey>("featured");

  useEffect(() => {
    const value = params.get("category");
    setCategory(isCategory(value) ? value : "All");
  }, [params]);

  function selectCategory(next: Category | "All") {
    setCategory(next);
    const search = new URLSearchParams(params.toString());
    if (next === "All") search.delete("category");
    else search.set("category", next);
    const queryString = search.toString();
    router.replace(queryString ? `/shop?${queryString}` : "/shop", { scroll: false });
  }

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const filtered = products.filter((product) => {
      const matchesQuery =
        needle.length === 0 ||
        `${product.name} ${product.brand} ${product.description} ${product.category}`
          .toLowerCase()
          .includes(needle);
      const matchesBrand = brand === "All" || product.brand === brand;
      const matchesCategory = category === "All" || product.category === category;
      return matchesQuery && matchesBrand && matchesCategory;
    });

    return filtered.sort((a, b) => {
      if (sort === "name") return a.name.localeCompare(b.name);
      if (sort === "price-asc") return fromPrice(a) - fromPrice(b);
      if (sort === "price-desc") return fromPrice(b) - fromPrice(a);
      if (a.featured !== b.featured) return a.featured ? -1 : 1;
      return a.name.localeCompare(b.name);
    });
  }, [brand, category, products, query, sort]);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-5 md:px-8">
      <div className="grid gap-4 border border-gold/15 bg-matte p-4 md:grid-cols-[1.4fr_0.8fr_0.8fr]">
        <label className="relative block">
          <span className="sr-only">Search perfumes</span>
          <Search
            strokeWidth={1.5}
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted"
          />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search perfumes"
            className="field pl-10"
          />
        </label>
        <label>
          <span className="sr-only">Filter by brand</span>
          <select value={brand} onChange={(event) => setBrand(event.target.value)} className="field">
            <option value="All">All houses</option>
            {siteConfig.brands.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span className="sr-only">Sort by price</span>
          <select
            value={sort}
            onChange={(event) => setSort(event.target.value as SortKey)}
            className="field"
          >
            <option value="featured">Featured</option>
            <option value="price-asc">Price: low to high</option>
            <option value="price-desc">Price: high to low</option>
            <option value="name">Name</option>
          </select>
        </label>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-2">
        {(["All", ...siteConfig.categories] as const).map((item) => {
          const selected = category === item;
          return (
            <button
              key={item}
              type="button"
              aria-pressed={selected}
              onClick={() => selectCategory(item)}
              className={`min-h-11 border px-4 py-2 text-[11px] uppercase tracking-[0.16em] transition duration-300 ${
                selected
                  ? "border-gold bg-gold text-ink"
                  : "border-gold/25 text-ivory hover:border-gold"
              }`}
            >
              {item === "All" ? "All" : item === "Men" ? "Men's" : item === "Women" ? "Women's" : "Unisex"}
            </button>
          );
        })}
        <p className="w-full text-xs tracking-[0.14em] text-ivory/50 uppercase sm:ml-auto sm:w-auto">
          {visible.length} {visible.length === 1 ? "fragrance" : "fragrances"}
        </p>
      </div>

      <div className="mt-8">
        <ProductGrid products={visible} />
      </div>
    </div>
  );
}
