import { MessageCircle, Sparkles, Truck } from "lucide-react";
import Link from "next/link";

const steps = [
  {
    title: "Discover",
    text: "Browse RAHZAR perfumes by house or category and open the fragrance you want.",
    icon: Sparkles,
  },
  {
    title: "Decant",
    text: "Pick a decant size or a full 100ml — the same juice, in a pour that fits you.",
    icon: Truck,
  },
  {
    title: "Confirm",
    text: "Transfer payment, then share your screenshot on WhatsApp. We prepare by hand.",
    icon: MessageCircle,
  },
] as const;

export function HomeJourney() {
  return (
    <section className="border-b border-gold/20 bg-gradient-to-b from-matte/40 to-soft/30">
      <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-5 sm:py-20 md:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="eyebrow">The ritual</p>
            <h2 className="title-serif mt-4 text-4xl md:text-5xl">From browse to doorstep</h2>
            <p className="section-intro mt-4">
              Choose a RAHZAR perfume, pick a decant size, then confirm the order on WhatsApp after
              payment.
            </p>
          </div>
          <Link href="/shop" className="btn-gold shrink-0">
            Start exploring
          </Link>
        </div>
        <ol className="mt-12 grid gap-5 md:grid-cols-3">
          {steps.map((step, index) => (
            <li key={step.title} className="step-card">
              <span className="step-index">{String(index + 1).padStart(2, "0")}</span>
              <span className="icon-well mt-6">
                <step.icon strokeWidth={1.25} className="h-5 w-5" />
              </span>
              <h3 className="title-serif mt-5 text-2xl">{step.title}</h3>
              <p className="mt-3 text-sm leading-7 text-ink/70">{step.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}