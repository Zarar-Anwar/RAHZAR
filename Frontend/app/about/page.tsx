import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/components/PageIntro";

export const metadata: Metadata = {
  title: "About Us",
  description: "The RAHZAR house of original fragrance decants.",
};

const pillars = [
  {
    title: "Authenticity",
    text: "The fragrances are original. A decant is a measured portion of that perfume, not a substitute story.",
  },
  {
    title: "Quality",
    text: "Preparation stays careful and quiet: clean decants, considered sizes, and packaging that respects the scent.",
  },
  {
    title: "Elegance",
    text: "The house is matte black and champagne gold — the same restraint on the bottle and on the page.",
  },
  {
    title: "Accessibility",
    text: "Sizes from 2ml to 15ml let a signature be discovered before a full bottle is chosen.",
  },
  {
    title: "Customer experience",
    text: "Orders are reviewed by hand. Payment is confirmed only after we see your transfer, then the parcel is prepared.",
  },
];

export default function AboutPage() {
  return (
    <>
      <PageIntro eyebrow="The house" title="About Us" />
      <article className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-5 sm:py-16 md:px-8">
        <p className="max-w-3xl font-serif text-3xl leading-snug text-ivory md:text-4xl">
          RAHZAR is where fragrance meets elegance. We bring you carefully selected original
          fragrances from renowned perfume houses, presented in premium decant sizes so you can
          discover your signature scent.
        </p>
        <div className="mt-14 grid gap-8 md:grid-cols-2">
          {pillars.map((pillar) => (
            <section key={pillar.title} className="border-t border-gold/20 pt-6">
              <h2 className="font-serif text-3xl text-gold">{pillar.title}</h2>
              <p className="mt-3 max-w-md text-sm leading-7 text-ivory/70">{pillar.text}</p>
            </section>
          ))}
        </div>
        <Link href="/shop" className="btn-gold mt-14">
          Shop Collection
        </Link>
      </article>
    </>
  );
}
