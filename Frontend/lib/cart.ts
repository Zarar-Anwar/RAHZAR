import { getProductFromCatalog } from "@/lib/catalog-store";
import { lineTotal, unitPrice } from "@/lib/pricing";
import type { CartItem, DecantSize, Product } from "@/lib/types";

export const CART_STORAGE_KEY = "rahzar-cart";

export type ResolvedLine = {
  product: Product;
  size: DecantSize;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
};

export function cartLineKey(productId: string, size: DecantSize) {
  return `${productId}:${size}`;
}

export function resolveCart(items: CartItem[]) {
  const lines: ResolvedLine[] = [];
  const missing: CartItem[] = [];

  for (const item of items) {
    const product = getProductFromCatalog(item.productId);
    if (!product || product.sizes[item.size] === undefined) {
      missing.push(item);
      continue;
    }

    const price = unitPrice(product, item.size);
    lines.push({
      product,
      size: item.size,
      quantity: item.quantity,
      unitPrice: price,
      lineTotal: lineTotal(price, item.quantity),
    });
  }

  const subtotal = lines.reduce((sum, line) => sum + line.lineTotal, 0);
  const count = items.reduce((sum, item) => sum + item.quantity, 0);

  return { lines, missing, subtotal, count };
}

export function parseStoredCart(raw: string | null): CartItem[] {
  if (!raw) return [];

  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];

    return parsed.flatMap((entry) => {
      if (!entry || typeof entry !== "object") return [];
      const item = entry as Partial<CartItem>;
      const size = item.size;
      const quantity = item.quantity;
      if (
        typeof item.productId !== "string" ||
        (size !== "5ml" && size !== "10ml" && size !== "15ml" && size !== "100ml") ||
        typeof quantity !== "number" ||
        !Number.isFinite(quantity) ||
        quantity < 1
      ) {
        return [];
      }
      return [{ productId: item.productId, size, quantity: Math.min(20, Math.floor(quantity)) }];
    });
  } catch {
    return [];
  }
}
