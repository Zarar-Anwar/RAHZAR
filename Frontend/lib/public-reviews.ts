import { siteConfig } from "@/config/site";

export type PublicReview = {
  id: number;
  productId?: string;
  authorName: string;
  authorCity: string;
  rating: number;
  body: string;
  productBrand: string;
  productName: string;
  createdAt?: string;
};

function apiBase() {
  const base = siteConfig.orderApiUrl?.trim() || "";
  if (base) return base.replace(/\/$/, "");
  if (typeof window !== "undefined") return window.location.origin;
  return "";
}

export async function fetchPublicReviews(limit = 8): Promise<PublicReview[]> {
  const response = await fetch(`${apiBase()}/api/feedback/public?limit=${limit}`, {
    cache: "no-store",
  });
  if (!response.ok) return [];
  const data = (await response.json()) as { reviews?: PublicReview[] };
  return Array.isArray(data.reviews) ? data.reviews : [];
}