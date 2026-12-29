import { Star } from "lucide-react";

export function RatingStars({
  rating,
  size = "sm",
}: {
  rating: number;
  size?: "sm" | "md";
}) {
  const filled = Math.min(5, Math.max(0, rating));
  const dim = size === "md" ? "h-4 w-4" : "h-3.5 w-3.5";
  return (
    <span className="inline-flex items-center gap-0.5 text-gold" aria-hidden>
      {Array.from({ length: 5 }).map((_, i) => {
        const fill = Math.min(1, Math.max(0, filled - i));
        return (
          <Star
            key={i}
            className={`${dim} stroke-gold ${fill >= 0.75 ? "fill-gold-light" : fill > 0.2 ? "fill-gold-light/50" : "fill-transparent opacity-35"}`}
            strokeWidth={1.25}
          />
        );
      })}
    </span>
  );
}

export function RatingSummary({
  averageRating,
  reviewCount,
  size = "sm",
}: {
  averageRating: number;
  reviewCount: number;
  size?: "sm" | "md";
}) {
  if (reviewCount < 1) {
    return null;
  }
  const label = `${averageRating.toFixed(1)} out of 5 from ${reviewCount} review${reviewCount === 1 ? "" : "s"}`;
  return (
    <span className="inline-flex items-center gap-2" aria-label={label}>
      <RatingStars rating={averageRating} size={size} />
      <span className={`tabular-nums text-ink/70 ${size === "md" ? "text-sm" : "text-xs"}`}>
        {averageRating.toFixed(1)}
        <span className="text-ink/45"> ({reviewCount})</span>
      </span>
    </span>
  );
}