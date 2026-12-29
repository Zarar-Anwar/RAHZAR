import { Droplets, Gem, Package, ShieldCheck } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { BrandMarquee } from "@/components/BrandMarquee";
import { HomeFeatured } from "@/components/HomeFeatured";
import { HomeJourney } from "@/components/HomeJourney";
import { HomeCollections } from "@/components/HomeCollections";
import { HomeBlackCollection } from "@/components/HomeBlackCollection";
import { HomeProof } from "@/components/HomeProof";
import { JsonLd } from "@/components/JsonLd";
import { products } from "@/data/products";
import {
  BRAND_HERO_ALT,
  BRAND_HERO_IMAGE,
  catalogPerfumeNames,
  defaultDescription,
  defaultTitle,
  brandJsonLd,
  decentCollectionJsonLd,
  faqJsonLd,
  homePageKeywords,
  homepageJsonLd,
  itemListJsonLd,
  pageMetadata,
  RAHZAR_DECENT_COLLECTION,
  storeJsonLd,
} from "@/lib/seo";

export const metadata: Metadata = {
  ...pageMetadata({
    title: "Original Perfume Decants in Pakistan",
    description: defaultDescription,
    path: "/",
    image: BRAND_HERO_IMAGE,
    keywords: homePageKeywords,
  }),
  title: { absolute: defaultTitle },
};

const reasons = [
  {
    title: "Authentic Original Fragrances",
    text: "Every RAHZAR decant is poured from a sealed original bottle of Lattafa, Afnan, Rasasi, or Ahmed Al Maghribi.",
    icon: ShieldCheck,
  },
  {
    title: "Decants from 5ml to 100ml",
    text: "Try a perfume in 5ml, 10ml, or 15ml, or order the full 100ml bottle when you already know the scent.",
    icon: Droplets,
  },
  {
    title: "Packed for gifting",
    text: "Each perfume order is prepared by hand and packed so the decant arrives clean and ready to wear.",
    icon: Package,
  },
  {
    title: "Perfume without the full-bottle price",
    text: "Discover Arabian signatures in sizes that cost less than a full bottle.",
    icon: Gem,
  },
] as const;

const faqs = [
  {
    question: "Are RAHZAR perfumes original?",
    answer:
      "Yes. RAHZAR Perfumes pours every decant from a sealed original bottle of Lattafa, Afnan, Rasasi, or Ahmed Al Maghribi.",
  },
  {
    question: "Which perfumes does RAHZAR sell?",
    answer: `RAHZAR sells original perfume decants including ${catalogPerfumeNames.join(", ")}.`,
  },
  {
    question: "Which perfume sizes does RAHZAR sell?",
    answer: "RAHZAR sells perfume decants in 5ml, 10ml, and 15ml, plus full 100ml bottles.",
  },
  {
    question: "How do I order a perfume from RAHZAR?",
    answer:
      "Choose a perfume and size, place the order, transfer payment, then send the screenshot on WhatsApp. RAHZAR confirms every order by hand.",
  },
  {
    question: "Does RAHZAR deliver perfumes across Pakistan?",
    answer: "Yes. RAHZAR Perfumes delivers perfume orders nationwide in Pakistan.",
  },
  {
    question: `What is the ${RAHZAR_DECENT_COLLECTION}?`,
    answer: `The ${RAHZAR_DECENT_COLLECTION} is RAHZAR Fine Fragrances signature line of matte-black, gold-foil perfume decants poured from original bottles in Pakistan.`,
  },
] as const;

export default function HomePage() {
  return (
    <>
      <JsonLd
        data={[
          homepageJsonLd(),
          brandJsonLd(),
          decentCollectionJsonLd(),
          storeJsonLd(),
          itemListJsonLd(products, "/"),
          faqJsonLd([...faqs]),
        ]}
      />
      <section className="relative overflow-hidden pt-20 sm:pt-24">
        <div className="mx-auto grid w-full max-w-6xl items-center gap-8 px-4 py-10 sm:px-5 sm:py-14 md:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.12fr)] lg:gap-14 lg:py-16">
          <div className="order-2 lg:order-1">
            <p className="eyebrow">RAHZAR Fine Fragrances · Pakistan</p>
            <h1 className="title-serif mt-5 max-w-xl text-[clamp(2.4rem,7vw,4.6rem)] leading-[0.95]">
              Original RAHZAR perfume decants, poured for real wear.
            </h1>
            <p className="mt-6 max-w-xl text-base leading-8 text-ink/75 md:text-lg">
              Shop original perfumes from Afnan, Lattafa, Rasasi, and Ahmed Al Maghribi. RAHZAR
              Perfumes fills 5ml, 10ml, 15ml, and 100ml decants and confirms every order on
              WhatsApp.
            </p>
            <ul className="mt-6 flex flex-wrap gap-2">
              {catalogPerfumeNames.map((name) => (
                <li
                  key={name}
                  className="rounded-full border border-gold/25 bg-matte/80 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.14em] text-ink/65"
                >
                  {name}
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link href="/shop" className="btn-gold">
                Shop perfumes
              </Link>
              <Link href="/about" className="btn-line">
                About RAHZAR
              </Link>
            </div>
            <ul className="mt-10 grid gap-3 sm:grid-cols-3">
              <li className="trust-pill justify-center">Original bottles</li>
              <li className="trust-pill justify-center">Hand-filled decants</li>
              <li className="trust-pill justify-center">Delivery in Pakistan</li>
            </ul>
          </div>
          <figure className="order-1 w-full lg:order-2">
            <div className="hero-collection-frame">
              <img
                src={BRAND_HERO_IMAGE}
                alt={BRAND_HERO_ALT}
                width={1024}
                height={1024}
                fetchPriority="high"
                decoding="async"
                className="hero-collection-img"
              />
            </div>
            <figcaption className="mt-4 text-center text-[11px] leading-6 tracking-[0.12em] text-ink/55 uppercase lg:text-left">
              {RAHZAR_DECENT_COLLECTION} · black &amp; gold decants · Pakistan
            </figcaption>
          </figure>
        </div>
      </section>

      <BrandMarquee />

      <HomeBlackCollection />

      <section
        id="collections"
        className="mx-auto w-full max-w-6xl scroll-mt-24 px-4 py-16 sm:px-5 sm:py-20 md:px-8"
      >
        <p className="eyebrow">Shop by category</p>
        <h2 className="title-serif mt-4 text-4xl md:text-5xl">Men, women, and unisex perfumes</h2>
        <p className="section-intro mt-4">
          Browse RAHZAR perfume decants by who they are worn for. Shop Afnan 9PM, Hawas Ice, Yara,
          The Kingdom, Khamrah Qahwa, and Kaaf in 5ml, 10ml, 15ml, and 100ml.
        </p>
        <HomeCollections />
      </section>

      <HomeJourney />

      <HomeFeatured />

      <section className="section-glow border-y border-gold/20">
        <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-5 sm:py-20 md:px-8">
          <p className="eyebrow">Why RAHZAR</p>
          <h2 className="title-serif mt-4 text-4xl">A perfume house you can order from</h2>
          <p className="section-intro mt-4">
            RAHZAR is a working perfume shop: original juice, clear sizes, live stock, and WhatsApp
            confirmation after payment.
          </p>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {reasons.map((reason) => (
              <article key={reason.title} className="surface-card p-6">
                <div className="icon-well">
                  <reason.icon strokeWidth={1.25} className="h-5 w-5" />
                </div>
                <h3 className="title-serif mt-5 text-2xl">{reason.title}</h3>
                <p className="mt-3 text-sm leading-7 text-ink/70">{reason.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section-glow border-t border-gold/20">
        <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-5 sm:py-20 md:px-8">
          <div className="surface-card grid gap-8 p-8 md:grid-cols-[1fr_1.1fr] md:p-12 lg:items-center">
            <div>
              <p className="eyebrow">The house</p>
              <h2 className="title-serif mt-5 text-[clamp(2rem,5vw,3rem)] leading-tight">
                RAHZAR perfume decants for everyday wear and gifting.
              </h2>
            </div>
            <div className="surface-inset p-6 md:p-8">
              <p className="text-base leading-8 text-ink/72">
                RAHZAR Perfumes is a Pakistan perfume shop for original fragrances in smaller sizes.
                Try a scent before a full bottle, or order 100ml when the perfume is already yours.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/shop" className="btn-gold">
                  Shop collection
                </Link>
                <Link href="/contact" className="btn-line">
                  Contact us
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-gold/20">
        <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-5 sm:py-20 md:px-8">
          <p className="eyebrow">Perfume questions</p>
          <h2 className="title-serif mt-4 text-4xl">RAHZAR perfume FAQ</h2>
          <div className="mt-10 grid gap-5 md:grid-cols-2">
            {faqs.map((item) => (
              <article key={item.question} className="surface-panel p-6">
                <h3 className="title-serif text-2xl">{item.question}</h3>
                <p className="mt-3 text-sm leading-7 text-ink/70">{item.answer}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <HomeProof />
    </>
  );
}