"use client";

import { useEffect, useState } from "react";
import { RatingStars, RatingSummary } from "@/components/RatingStars";
import { fetchProductReviews, type ProductReviewsPayload } from "@/lib/product-reviews";
import type { PublicReview } from "@/lib/public-reviews";

function reviewCaption(review: PublicReview) {
  const name = review.authorName.trim() || "RAHZAR customer";
  const city = review.authorCity.trim();
  return city ? `${name} · ${city}` : name;
}

export function ProductReviews({ productId, productName }: { productId: string; productName: string }) {
  const [payload, setPayload] = useState<ProductReviewsPayload | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchProductReviews(productId)
      .then((data) => {
        if (!cancelled) setPayload(data);
      })
      .catch(() => {
        if (!cancelled) {
          setPayload({ productId, reviewCount: 0, averageRating: 0, reviews: [] });
        }
      });
    return () => {
      cancelled = true;
    };
  }, [productId]);

  return (
    <section id="reviews" className="mx-auto w-full max-w-6xl scroll-mt-28 px-4 pb-24 sm:px-5 md:px-8">
      <p className="eyebrow">Wearer notes</p>
      <h2 className="title-serif mt-3 text-3xl sm:text-4xl">Reviews for {productName}</h2>
      {payload ? (
        <div className="mt-4">
          <RatingSummary
            averageRating={payload.averageRating}
            reviewCount={payload.reviewCount}
            size="md"
          />
        </div>
      ) : (
        <p className="mt-4 text-sm text-ink/50">Loading reviews…</p>
      )}

      {payload && payload.reviews.length === 0 ? (
        <p className="mt-8 text-sm leading-7 text-ink/60">
          No public reviews for this perfume yet. After your order, RAHZAR can send a one-time
          review link.
        </p>
      ) : null}

      {payload && payload.reviews.length > 0 ? (
        <div className="mt-8 grid gap-5 md:grid-cols-2">
          {payload.reviews.map((review) => (
            <figure key={review.id} className="quote-card">
              <RatingStars rating={review.rating} size="md" />
              <blockquote className="mt-4 text-base leading-8 text-ink/80">
                &ldquo;{review.body}&rdquo;
              </blockquote>
              <figcaption className="mt-5 text-[11px] font-medium uppercase tracking-[0.2em] text-muted">
                {reviewCaption(review)}
              </figcaption>
            </figure>
          ))}
        </div>
      ) : null}
    </section>
  );
}