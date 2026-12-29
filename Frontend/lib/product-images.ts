import type { Product } from "@/lib/types";

/** Original bottle photos (slug-keyed filenames under public/). */
export const ORIGINAL_PRODUCT_IMAGES: Record<string, string> = {
  "lattafa-yara": "/images/products/original/lattafa-yara.jpg",
  "lattafa-the-kingdom": "/images/products/original/lattafa-the-kingdom.jpg",
  "afnan-9pm": "/images/products/original/afnan-9pm.jpg",
  "rasasi-hawas-ice": "/images/products/original/rasasi-hawas-ice.jpg",
  "ahmed-al-maghribi-kaaf": "/images/products/original/ahmed-al-maghribi-kaaf.jpg",
  "lattafa-khamrah-qahwa": "/images/products/original/lattafa-khamrah-qahwa.jpg",
};

export function themeImageFor(product: Pick<Product, "id" | "image" | "imageTheme">) {
  return product.imageTheme ?? product.image;
}

export function originalImageFor(product: Pick<Product, "id" | "imageOriginal">) {
  return product.imageOriginal ?? ORIGINAL_PRODUCT_IMAGES[product.id] ?? null;
}

export function resolveProductImage(
  product: Product,
  useOriginal: boolean,
): string {
  const original = originalImageFor(product);
  if (original && useOriginal !== false) return original;
  if (original) return original;
  return themeImageFor(product);
}

export function productImageFitClass(useOriginal: boolean) {
  return useOriginal
    ? "object-contain bg-gradient-to-br from-soft via-ivory to-blush/30 p-4"
    : "object-cover";
}