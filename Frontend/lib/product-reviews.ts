import { siteConfig } from "@/config/site";
import type { PublicReview } from "@/lib/public-reviews";

export type ProductRating = {
  productId: string;
  reviewCount: number;
  averageRating: number;
};

export type ProductReviewsPayload = {
  productId: string;
  reviewCount: number;
  averageRating: number;
  reviews: PublicReview[];
};

function apiBase() {
  const base = siteConfig.orderApiUrl?.trim() || "";
  if (base) return base.replace(/\/$/, "");
  if (typeof window !== "undefined") return window.location.origin;
  return "";
}

let ratingsCache: ProductRating[] | null = null;
let ratingsPromise: Promise<ProductRating[]> | null = null;

export async function fetchProductRatings(): Promise<ProductRating[]> {
  if (ratingsCache) return ratingsCache;
  if (ratingsPromise) return ratingsPromise;
  ratingsPromise = (async () => {
    const response = await fetch(`${apiBase()}/api/feedback/ratings`, { cache: "no-store" });
    if (!response.ok) return [];
    const data = (await response.json()) as { ratings?: ProductRating[] };
    ratingsCache = Array.isArray(data.ratings) ? data.ratings : [];
    return ratingsCache;
  })().finally(() => {
    ratingsPromise = null;
  });
  return ratingsPromise;
}

export async function fetchProductReviews(productId: string): Promise<ProductReviewsPayload> {
  const empty: ProductReviewsPayload = {
    productId,
    reviewCount: 0,
    averageRating: 0,
    reviews: [],
  };
  const response = await fetch(
    `${apiBase()}/api/feedback/product/${encodeURIComponent(productId)}`,
    { cache: "no-store" },
  );
  if (!response.ok) return empty;
  const data = (await response.json()) as Partial<ProductReviewsPayload>;
  return {
    productId,
    reviewCount: Number(data.reviewCount) || 0,
    averageRating: Number(data.averageRating) || 0,
    reviews: Array.isArray(data.reviews) ? data.reviews : [],
  };
}

export function ratingForProduct(ratings: ProductRating[], productId: string): ProductRating | null {
  return ratings.find((row) => row.productId === productId) ?? null;
}