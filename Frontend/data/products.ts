import catalog from "@/data/rahzar-products.json";
import type { Category } from "@/config/site";
import { ORIGINAL_PRODUCT_IMAGES } from "@/lib/product-images";
import type { Product } from "@/lib/types";

const bottleArt = [
  "/images/products/sample-01.svg",
  "/images/products/sample-02.svg",
  "/images/products/sample-03.svg",
  "/images/products/sample-04.svg",
  "/images/products/sample-05.svg",
  "/images/products/sample-06.svg",
] as const;

const categories: Record<string, Category> = {
  Men: "Men",
  Women: "Women",
  Unisex: "Unisex",
};

function sizeField(sizes: (typeof catalog.products)[number]["sizes"], ml: number) {
  return sizes.find((size) => size.ml === ml);
}

function priceFor(sizes: (typeof catalog.products)[number]["sizes"], ml: number) {
  return sizeField(sizes, ml)?.pricePKR ?? 0;
}

function stockFor(sizes: (typeof catalog.products)[number]["sizes"], ml: number) {
  return sizeField(sizes, ml)?.stock ?? 0;
}

export const staticProducts: Product[] = catalog.products
  .filter((item) => item.isActive)
  .map((item, index) => ({
    id: item.id,
    slug: item.id,
    brand: item.brand,
    name: item.name,
    category: categories[item.audience] ?? "Unisex",
    description:
      item.description ??
      item.authenticity ??
      "Decanted from an original branded perfume.",
    image: bottleArt[index % bottleArt.length],
    imageTheme: bottleArt[index % bottleArt.length],
    imageOriginal: ORIGINAL_PRODUCT_IMAGES[item.id],
    featured: true,
    sizes: {
      "5ml": priceFor(item.sizes, 5),
      "10ml": priceFor(item.sizes, 10),
      "15ml": priceFor(item.sizes, 15),
      "100ml": priceFor(item.sizes, 100),
    },
    stock: {
      "5ml": stockFor(item.sizes, 5),
      "10ml": stockFor(item.sizes, 10),
      "15ml": stockFor(item.sizes, 15),
      "100ml": stockFor(item.sizes, 100),
    },
  }));

/** Build-time catalogue. Live prices come from /api/catalog on the running site. */
export const products = staticProducts;

export function getProductBySlug(slug: string) {
  return staticProducts.find((product) => product.slug === slug);
}

export function getProductById(id: string) {
  return staticProducts.find((product) => product.id === id);
}

export function getFeaturedProducts() {
  return staticProducts.filter((product) => product.featured);
}
