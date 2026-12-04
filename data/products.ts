import type { Product } from "@/lib/types";

/**
 * Sample catalogue only.
 * Replace names, descriptions, images, and every size price before launch.
 * Prices are in PKR and are intentionally unset (0).
 */
export const products: Product[] = [
  {
    id: "product-1",
    slug: "sample-perfume-01",
    brand: "Lattafa",
    name: "Sample Perfume 01",
    category: "Men",
    description:
      "Sample description. Replace this with the fragrance story before publishing.",
    image: "/images/products/sample-01.svg",
    featured: true,
    sizes: { "2ml": 0, "5ml": 0, "10ml": 0, "15ml": 0 },
  },
  {
    id: "product-2",
    slug: "sample-perfume-02",
    brand: "Afnan",
    name: "Sample Perfume 02",
    category: "Men",
    description:
      "Sample description. Replace this with the fragrance story before publishing.",
    image: "/images/products/sample-02.svg",
    featured: true,
    sizes: { "2ml": 0, "5ml": 0, "10ml": 0, "15ml": 0 },
  },
  {
    id: "product-3",
    slug: "sample-perfume-03",
    brand: "Rasasi",
    name: "Sample Perfume 03",
    category: "Men",
    description:
      "Sample description. Replace this with the fragrance story before publishing.",
    image: "/images/products/sample-03.svg",
    featured: true,
    sizes: { "2ml": 0, "5ml": 0, "10ml": 0, "15ml": 0 },
  },
  {
    id: "product-4",
    slug: "sample-perfume-04",
    brand: "Ahmed Al Maghribi",
    name: "Sample Perfume 04",
    category: "Women",
    description:
      "Sample description. Replace this with the fragrance story before publishing.",
    image: "/images/products/sample-04.svg",
    featured: true,
    sizes: { "2ml": 0, "5ml": 0, "10ml": 0, "15ml": 0 },
  },
  {
    id: "product-5",
    slug: "sample-perfume-05",
    brand: "Lattafa",
    name: "Sample Perfume 05",
    category: "Women",
    description:
      "Sample description. Replace this with the fragrance story before publishing.",
    image: "/images/products/sample-05.svg",
    featured: false,
    sizes: { "2ml": 0, "5ml": 0, "10ml": 0, "15ml": 0 },
  },
  {
    id: "product-6",
    slug: "sample-perfume-06",
    brand: "Afnan",
    name: "Sample Perfume 06",
    category: "Unisex",
    description:
      "Sample description. Replace this with the fragrance story before publishing.",
    image: "/images/products/sample-06.svg",
    featured: true,
    sizes: { "2ml": 0, "5ml": 0, "10ml": 0, "15ml": 0 },
  },
];

export function getProductBySlug(slug: string) {
  return products.find((product) => product.slug === slug);
}

export function getProductById(id: string) {
  return products.find((product) => product.id === id);
}

export function getFeaturedProducts() {
  return products.filter((product) => product.featured);
}
