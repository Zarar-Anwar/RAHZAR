import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { PageIntro } from "@/components/PageIntro";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "About",
  description:
    "About RAHZAR Perfumes — a Pakistan fragrance house for original perfume decants including Afnan 9PM, Hawas Ice, Yara, The Kingdom, Khamrah Qahwa, and Kaaf.",
  path: "/about",
});

const pillars = [
  {
    title: "Original perfume",
    text: "Every RAHZAR decant is poured from a sealed original bottle. You receive the same perfume, in a smaller size.",
  },
  {
    title: "Clear sizes",
    text: "Choose 5ml, 10ml, 15ml, or 100ml. Stock is shown on each perfume so you can see what is left.",
  },
  {
    title: "Hand preparation",
    text: "Orders are checked by the house. After payment is confirmed, the perfume is packed and dispatched.",
  },
  {
    title: "Pakistan delivery",
    text: "RAHZAR delivers perfume orders nationwide. Delivery is added once per order, with free delivery above the shop threshold.",
  },
];

export default function AboutPage() {
  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "RAHZAR Perfumes", path: "/" },
          { name: "About", path: "/about" },
        ])}
      />
      <PageIntro
        eyebrow="The house"
        title="About RAHZAR Perfumes"
        text="A Pakistan perfume shop for original RAHZAR perfume decants."
      />
      <article className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-5 sm:py-16 md:px-8">
        <p className="lead-serif max-w-3xl">
          RAHZAR Perfumes sells original Arabian fragrances as decants. The house exists so you can
          wear Lattafa, Afnan, Rasasi, and Ahmed Al Maghribi perfumes without committing to a full
          bottle first.
        </p>
        <div className="mt-14 grid gap-8 md:grid-cols-2">
          {pillars.map((pillar) => (
            <section key={pillar.title} className="surface-panel p-6 sm:p-7">
              <h2 className="title-serif text-3xl text-gold">{pillar.title}</h2>
              <p className="mt-3 max-w-md text-sm leading-7 text-ink/70">{pillar.text}</p>
            </section>
          ))}
        </div>
        <Link href="/shop" className="btn-gold mt-14">
          Shop perfumes
        </Link>
      </article>
    </>
  );
}