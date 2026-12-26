import { DECANT_SIZES, type DecantSize, type Product } from "@/lib/types";

export function stockForSize(product: Product, size: DecantSize): number {
  return Math.max(0, Math.round(product.stock?.[size] ?? 0));
}

/** Original listing count for a size (remaining + paid sales). */
export function listedCount(product: Product, size: DecantSize): number {
  const fromApi = product.stockListed?.[size];
  if (typeof fromApi === "number" && Number.isFinite(fromApi)) {
    return Math.max(stockForSize(product, size), Math.round(fromApi));
  }
  return stockForSize(product, size);
}

export function totalStock(product: Product): number {
  return DECANT_SIZES.reduce((sum, size) => sum + stockForSize(product, size), 0);
}

export function totalListed(product: Product): number {
  return DECANT_SIZES.reduce((sum, size) => sum + listedCount(product, size), 0);
}

export function listedStockBlock(product: Product, size?: DecantSize | null) {
  if (size) {
    return {
      listed: listedCount(product, size),
      remaining: stockForSize(product, size),
    };
  }
  return {
    listed: totalListed(product),
    remaining: totalStock(product),
  };
}