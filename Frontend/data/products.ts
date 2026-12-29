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

const perfumeCopy: Record<string, string> = {
  "afnan-9pm":
    "Afnan 9PM original perfume from RAHZAR. A men's fragrance poured from a sealed bottle into 5ml, 10ml, 15ml, or a full 100ml perfume.",
  "rasasi-hawas-ice":
    "Rasasi Hawas Ice original perfume from RAHZAR. A fresh men's fragrance available as a 5ml, 10ml, or 15ml perfume decant, or as a 100ml bottle.",
  "ahmed-al-maghribi-kaaf":
    "Ahmed Al Maghribi Kaaf original perfume from RAHZAR. Hand-filled perfume decants in 5ml, 10ml, and 15ml, plus the full 100ml bottle.",
  "lattafa-khamrah-qahwa":
    "Lattafa Khamrah Qahwa original perfume from RAHZAR. A unisex fragrance sold as perfume decants from 5ml to 15ml, or as a 100ml bottle.",
  "lattafa-the-kingdom":
    "Lattafa The Kingdom original perfume from RAHZAR. A women's fragrance available in 5ml, 10ml, 15ml, and 100ml perfume sizes.",
  "lattafa-yara":
    "Lattafa Yara original perfume from RAHZAR. A women's fragrance poured from a sealed bottle into 5ml, 10ml, 15ml, or 100ml.",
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

function descriptionFor(item: (typeof catalog.products)[number]) {
  if (perfumeCopy[item.id]) return perfumeCopy[item.id];
  if (item.description && item.description !== "Decanted from sealed original branded perfume") {
    return item.description;
  }
  return `${item.brand} ${item.name} original perfume, hand-decanted by RAHZAR Perfumes. Choose 5ml, 10ml, 15ml, or a full 100ml bottle.`;
}

export const staticProducts: Product[] = catalog.products
  .filter((item) => item.isActive)
  .map((item, index) => ({
    id: item.id,
    slug: item.id,
    brand: item.brand,
    name: item.name,
    category: categories[item.audience] ?? "Unisex",
    description: descriptionFor(item),
    image: ORIGINAL_PRODUCT_IMAGES[item.id] ?? bottleArt[index % bottleArt.length],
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
