import { ProductCard } from "@/components/ProductCard";
import type { Product } from "@/lib/types";

export function ProductGrid({ products }: { products: Product[] }) {
  if (products.length === 0) {
    return (
      <div className="empty-state">
        <p className="title-serif text-3xl">No fragrances match</p>
        <p className="mt-3 text-sm text-ink/65">
          Try another name, house, or category.
        </p>
      </div>
    );
  }

  return (
    <div className="stagger-grid grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
