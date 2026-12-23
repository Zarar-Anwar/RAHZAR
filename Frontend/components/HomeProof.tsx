"use client";

import { Star } from "lucide-react";
import { useEffect, useState } from "react";
import { fetchPublicReviews, type PublicReview } from "@/lib/public-reviews";

function Stars({ rating }: { rating: number }) {
  const filled = Math.min(5, Math.max(0, Math.round(rating)));
  return (
    <div className="flex gap-0.5 text-gold" aria-label={`${filled} out of 5 stars`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          className={`h-3.5 w-3.5 stroke-gold ${i < filled ? "fill-gold-light" : "fill-transparent opacity-35"}`}
          strokeWidth={1}
        />
      ))}
    </div>
  );
}

function captionFor(review: PublicReview) {
  const name = review.authorName.trim();
  const city = review.authorCity.trim();
  const perfume =
    review.productBrand && review.productName
      ? `${review.productBrand} ${review.productName}`
      : review.productName || review.productBrand;
  if (city) return `${name} · ${city}`;
  if (perfume) return `${name} · ${perfume}`;
  return name;
}

export function HomeProof() {
  const [reviews, setReviews] = useState<PublicReview[] | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchPublicReviews(8)
      .then((rows) => {
        if (!cancelled) setReviews(rows);
      })
      .catch(() => {
        if (!cancelled) setReviews([]);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (reviews === null) {
    return (
      <section className="relative overflow-hidden border-t border-gold/25 section-glow">
        <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-5 sm:py-20 md:px-8">
          <p className="text-sm text-ink/50">Loading reviews…</p>
        </div>
      </section>
    );
  }

  if (reviews.length === 0) {
    return null;
  }

  return (
    <section className="relative overflow-hidden border-t border-gold/25 section-glow">
      <div
        className="pointer-events-none absolute -right-20 top-0 h-64 w-64 rounded-full bg-[radial-gradient(circle,rgba(232,200,130,0.25),transparent_70%)]"
        aria-hidden
      />
      <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-5 sm:py-20 md:px-8">
        <p className="eyebrow">What wearers say</p>
        <h2 className="title-serif mt-4 text-4xl">Quiet confidence</h2>
        <div className="mt-10 grid gap-5 md:grid-cols-2">
          {reviews.map((item) => (
            <figure key={item.id} className="quote-card">
              <Stars rating={item.rating} />
              <blockquote className="mt-4 text-base leading-8 text-ink/80">
                &ldquo;{item.body}&rdquo;
              </blockquote>
              <figcaption className="mt-5 text-[11px] font-medium uppercase tracking-[0.2em] text-muted">
                {captionFor(item)}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}