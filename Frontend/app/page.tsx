import { ChevronDown, Droplets, Gem, Package, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { BrandMarquee } from "@/components/BrandMarquee";
import { HomeFeatured } from "@/components/HomeFeatured";
import { HomeJourney } from "@/components/HomeJourney";
import { HomeProof } from "@/components/HomeProof";
import { products } from "@/data/products";

const collections = [
  {
    title: "Men's Fragrances",
    href: "/shop?category=Men",
    image: products.find((product) => product.category === "Men")?.image ?? "/images/products/sample-01.svg",
  },
  {
    title: "Women's Fragrances",
    href: "/shop?category=Women",
    image: products.find((product) => product.category === "Women")?.image ?? "/images/products/sample-04.svg",
  },
  {
    title: "Unisex Fragrances",
    href: "/shop?category=Unisex",
    image: products.find((product) => product.category === "Unisex")?.image ?? "/images/products/sample-06.svg",
  },
] as const;

const reasons = [
  {
    title: "Authentic Original Fragrances",
    text: "Decants drawn from original fragrances of renowned perfume houses.",
    icon: ShieldCheck,
  },
  {
    title: "Carefully Prepared Decants",
    text: "Decants from 5ml to 15ml, plus full 100ml when you want the bottle.",
    icon: Droplets,
  },
  {
    title: "Premium Packaging",
    text: "Quiet materials, gold accents, and a finish meant to be kept.",
    icon: Package,
  },
  {
    title: "Affordable Luxury",
    text: "Signature scents in sizes that are easier to discover and wear.",
    icon: Gem,
  },
] as const;

export default function HomePage() {
  return (
    <>
      <section className="relative flex min-h-[100svh] items-center overflow-hidden">
        <img
          src="/images/hero.svg"
          alt=""
          className="absolute inset-0 h-full w-full scale-105 object-cover"
        />
        <div
          className="hero-orb absolute -top-24 right-[8%] h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(232,200,130,0.55),transparent_68%)] blur-2xl"
          aria-hidden
        />
        <div
          className="hero-orb absolute bottom-10 left-[5%] h-56 w-56 rounded-full bg-[radial-gradient(circle,rgba(236,212,188,0.65),transparent_70%)] blur-xl"
          style={{ animationDelay: "-3s" }}
          aria-hidden
        />
        <div className="absolute inset-0 bg-gradient-to-r from-matte/90 via-matte/45 to-transparent md:from-matte/85 md:via-matte/35" />
        <div className="relative mx-auto w-full max-w-6xl px-4 py-28 sm:px-5 md:px-8">
          <p className="eyebrow">Arabian perfume decants</p>
          <h1 className="title-serif mt-5 max-w-3xl text-[clamp(2.5rem,9vw,5.5rem)] leading-[0.92]">
            The Art of Fine Fragrance.
          </h1>
          <p className="mt-6 max-w-xl text-base leading-8 text-ink/75 md:text-lg">
            Experience iconic Arabian fragrances, beautifully prepared and poured for discovery —
            not overwhelm.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Link href="/shop" className="btn-gold">
              Shop Collection
            </Link>
            <Link href="/about" className="btn-line">
              Our Story
            </Link>
          </div>
          <div className="mt-10 flex flex-wrap gap-3">
            <span className="trust-pill">Original bottles</span>
            <span className="trust-pill">Hand-filled decants</span>
            <span className="trust-pill">Nationwide delivery</span>
          </div>
        </div>
        <a href="#collections" className="hero-scroll" aria-label="Scroll to collections">
          <ChevronDown className="h-5 w-5" strokeWidth={1.5} />
        </a>
      </section>

      <BrandMarquee />

      <section
        id="collections"
        className="mx-auto w-full max-w-6xl scroll-mt-24 px-4 py-16 sm:px-5 sm:py-20 md:px-8"
      >
        <p className="eyebrow">Featured collections</p>
        <h2 className="title-serif mt-4 text-4xl md:text-5xl">Find your mood</h2>
        <p className="section-intro mt-4">
          Browse by character — warm orientals, soft florals, and easy unisex signatures poured in
          5ml, 10ml, 15ml, and 100ml.
        </p>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {collections.map((collection) => (
            <Link
              key={collection.title}
              href={collection.href}
              className="group surface-card relative flex min-h-60 items-end sm:min-h-80"
            >
              <img
                src={collection.image}
                alt=""
                className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-110"
              />
              <span className="absolute inset-0 bg-gradient-to-t from-gold-deep/90 via-ink/20 to-gold/10 opacity-95 transition duration-500 group-hover:opacity-100" />
              <span className="relative w-full p-6">
                <span className="font-serif text-3xl text-matte transition duration-300 group-hover:text-gold-light sm:text-4xl">
                  {collection.title}
                </span>
                <span className="mt-2 block text-[11px] tracking-[0.2em] text-matte/80 uppercase">
                  Explore →
                </span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      <HomeJourney />

      <HomeFeatured />

      <section className="section-glow border-y border-gold/20">
        <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-5 sm:py-20 md:px-8">
          <p className="eyebrow">Why RAHZAR</p>
          <h2 className="title-serif mt-4 text-4xl">Craft you can feel</h2>
          <p className="section-intro mt-4">
            Every order is prepared with the care you would expect from a boutique counter — not a
            warehouse shelf.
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
                Your next signature, in a size that feels personal.
              </h2>
            </div>
            <div className="surface-inset p-6 md:p-8">
              <p className="text-base leading-8 text-ink/72">
                RAHZAR is a fragrance destination. We present original scents in smaller sizes so a
                signature can be discovered, worn, and kept close — without leaving the character of
                the perfume behind.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/shop" className="btn-gold">
                  Shop collection
                </Link>
                <Link href="/about" className="btn-line">
                  About us
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <HomeProof />
    </>
  );
}