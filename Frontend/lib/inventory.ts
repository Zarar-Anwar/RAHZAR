import { DECANT_SIZES, type DecantSize, type Product } from "@/lib/types";

export function stockForSize(product: Product, size: DecantSize): number {
  return Math.max(0, Math.round(product.stock?.[size] ?? 0));
}

export function totalStock(product: Product): number {
  return DECANT_SIZES.reduce((sum, size) => sum + stockForSize(product, size), 0);
}

export function stockCaption(count: number): string {
  if (count <= 0) return "Out of stock";
  if (count === 1) return "1 left";
  if (count <= 3) return `${count} left`;
  return `${count} in stock`;
}

export function soldCaption(unitsSold: number | undefined): string | null {
  const sold = Math.max(0, Math.round(unitsSold ?? 0));
  if (sold <= 0) return null;
  if (sold === 1) return "1 decant sold";
  return `${sold} decants sold`;
}