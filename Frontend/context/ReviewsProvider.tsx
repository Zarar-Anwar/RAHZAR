"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  fetchProductRatings,
  ratingForProduct,
  type ProductRating,
} from "@/lib/product-reviews";

type ReviewsContextValue = {
  ratings: ProductRating[];
  ratingFor: (productId: string) => ProductRating | null;
};

const ReviewsContext = createContext<ReviewsContextValue | null>(null);

export function ReviewsProvider({ children }: { children: ReactNode }) {
  const [ratings, setRatings] = useState<ProductRating[]>([]);

  useEffect(() => {
    let cancelled = false;
    fetchProductRatings()
      .then((rows) => {
        if (!cancelled) setRatings(rows);
      })
      .catch(() => {
        if (!cancelled) setRatings([]);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const value = useMemo(
    () => ({
      ratings,
      ratingFor: (productId: string) => ratingForProduct(ratings, productId),
    }),
    [ratings],
  );

  return <ReviewsContext.Provider value={value}>{children}</ReviewsContext.Provider>;
}

export function useProductRating(productId: string) {
  const ctx = useContext(ReviewsContext);
  return ctx?.ratingFor(productId) ?? null;
}