import { siteConfig } from "@/config/site";

const items = [
  ...siteConfig.brands,
  "Original decants",
  "5ml · 10ml · 15ml · 100ml",
  "Hand-filled",
  ...siteConfig.brands,
];

export function BrandMarquee() {
  return (
    <section
      className="marquee-band relative border-y border-gold/25 bg-matte/75 py-4 backdrop-blur-sm"
      aria-label="Houses and craft"
    >
      <div className="marquee-mask pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-ivory to-transparent" />
      <div className="marquee-mask pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-ivory to-transparent" />
      <div className="marquee-viewport overflow-hidden">
        <ul className="marquee-track flex items-center gap-10 whitespace-nowrap">
          {items.map((label, index) => (
            <li
              key={`${label}-${index}`}
              className="flex items-center gap-10 text-[11px] font-medium uppercase tracking-[0.32em] text-ink/55"
            >
              <span>{label}</span>
              <span className="h-1 w-1 rounded-full bg-gold/50" aria-hidden />
            </li>
          ))}
          {items.map((label, index) => (
            <li
              key={`dup-${label}-${index}`}
              className="flex items-center gap-10 text-[11px] font-medium uppercase tracking-[0.32em] text-ink/55"
              aria-hidden
            >
              <span>{label}</span>
              <span className="h-1 w-1 rounded-full bg-gold/50" />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}