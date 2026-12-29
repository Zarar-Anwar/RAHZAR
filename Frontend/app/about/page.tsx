import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { PageIntro } from "@/components/PageIntro";
import {
  BRAND_HERO_ALT,
  BRAND_HERO_IMAGE,
  brandJsonLd,
  breadcrumbJsonLd,
  pageMetadata,
  RAHZAR_DECENT_COLLECTION,
} from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "About",
  description:
    "About RAHZAR Perfumes and the RAHZAR Decent Collection — matte-black, gold-foil perfume decants in Pakistan. Original Afnan, Lattafa, Rasasi, and Ahmed Al Maghribi pours.",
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
        data={[
          breadcrumbJsonLd([
            { name: "RAHZAR Perfumes", path: "/" },
            { name: "About", path: "/about" },
          ]),
          brandJsonLd(),
          {
            "@context": "https://schema.org",
            "@type": "AboutPage",
            name: "About RAHZAR Perfumes",
            description:
              "RAHZAR Fine Fragrances pours original perfumes into the RAHZAR Decent Collection black and gold decants in Pakistan.",
            url: "https://rahzarperfumes.pk/about",
            primaryImageOfPage: {
              "@type": "ImageObject",
              url: `https://rahzarperfumes.pk${BRAND_HERO_IMAGE}`,
              caption: BRAND_HERO_ALT,
            },
          },
        ]}
      />
      <PageIntro
        eyebrow="The house"
        title="About RAHZAR Perfumes"
        text="A Pakistan perfume shop for the RAHZAR Decent Collection — original pours in black & gold packaging."
      />
      <article className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-5 sm:py-16 md:px-8">
        <p className="lead-serif max-w-3xl">
          RAHZAR Perfumes sells original Arabian fragrances as decants. The house exists so you can
          wear Lattafa, Afnan, Rasasi, and Ahmed Al Maghribi perfumes without committing to a full
          bottle first — each order packed in {RAHZAR_DECENT_COLLECTION} matte-black boxes with gold
          foil labels.
        </p>
        <div className="mt-12 grid items-center gap-8 lg:grid-cols-2">
          <div className="hero-collection-frame">
            <img
              src={BRAND_HERO_IMAGE}
              alt={BRAND_HERO_ALT}
              width={1024}
              height={1024}
              loading="lazy"
              className="hero-collection-img"
            />
          </div>
          <div>
            <h2 className="title-serif text-3xl">RAHZAR Fine Fragrances</h2>
            <p className="mt-4 text-sm leading-7 text-ink/72">
              The black collection is how RAHZAR presents every hand-filled decant: clear perfume
              names, honest sizes, and original juice from sealed bottles. Order on the site, pay by
              bank transfer, and confirm on WhatsApp — the same flow for every perfume in the shop.
            </p>
          </div>
        </div>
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