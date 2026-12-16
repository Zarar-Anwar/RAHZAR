import { Star } from "lucide-react";

const highlights = [
  {
    quote: "Finally tried Yara without committing to a full bottle — the decant feels boutique, not sample-bin.",
    name: "Sara K.",
    city: "Lahore",
  },
  {
    quote: "Clean labels, honest sizes, and they actually reply on WhatsApp. Rare for online perfume in Pakistan.",
    name: "Hamza R.",
    city: "Karachi",
  },
] as const;

export function HomeProof() {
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
          {highlights.map((item) => (
            <figure key={item.name} className="quote-card">
              <div className="flex gap-0.5 text-gold" aria-hidden>
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="h-3.5 w-3.5 fill-gold-light stroke-gold" strokeWidth={1} />
                ))}
              </div>
              <blockquote className="mt-4 text-base leading-8 text-ink/80">&ldquo;{item.quote}&rdquo;</blockquote>
              <figcaption className="mt-5 text-[11px] font-medium uppercase tracking-[0.2em] text-muted">
                {item.name} · {item.city}
              </figcaption>
            </figure>
          ))}
        </div>
        <p className="mt-8 text-center text-xs tracking-[0.18em] text-ink/45 uppercase">
          Placeholder voices — swap for real reviews when you are ready
        </p>
      </div>
    </section>
  );
}