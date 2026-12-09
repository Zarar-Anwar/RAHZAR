import { Droplets, Gem, Package, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { ProductCard } from "@/components/ProductCard";
import { getFeaturedProducts, products } from "@/data/products";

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
    text: "Each bottle is portioned into 2ml, 5ml, 10ml, and 15ml.",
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
  const featured = getFeaturedProducts();

  return (
    <>
      <section className="relative flex min-h-[100svh] items-center overflow-hidden">
        <img
          src="/images/hero.svg"
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-ink/85 via-ink/75 to-ink md:bg-gradient-to-r md:from-ink md:via-ink/88 md:to-ink/35" />
        <div className="relative mx-auto w-full max-w-6xl px-4 py-28 sm:px-5 md:px-8">
          <p className="eyebrow">Arabian perfume decants</p>
          <h1 className="mt-4 max-w-3xl font-serif text-[clamp(2.4rem,9vw,5.25rem)] leading-[0.95] text-ivory">
            The Art of Fine Fragrance.
          </h1>
          <p className="mt-5 max-w-xl text-base leading-7 text-ivory/80 md:text-lg">
            Experience iconic Arabian fragrances, beautifully presented in every drop.
          </p>
          <Link href="/shop" className="btn-gold mt-6">
            Shop Collection
          </Link>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-5 sm:py-20 md:px-8">
        <p className="eyebrow">Featured collections</p>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {collections.map((collection) => (
            <Link
              key={collection.title}
              href={collection.href}
              className="group relative flex min-h-56 items-end overflow-hidden border border-gold/15 sm:min-h-80"
            >
              <img
                src={collection.image}
                alt=""
                className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105"
              />
              <span className="absolute inset-0 bg-gradient-to-t from-ink via-ink/20 to-transparent" />
              <span className="relative p-6 font-serif text-3xl text-ivory transition duration-300 group-hover:text-gold sm:text-4xl">
                {collection.title}
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="border-y border-gold/15 bg-matte">
        <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-5 sm:py-20 md:px-8">
          <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="eyebrow">Best sellers</p>
              <h2 className="mt-3 font-serif text-[clamp(2.25rem,8vw,3rem)] text-ivory">Chosen decants</h2>
            </div>
            <Link href="/shop" className="text-[11px] uppercase tracking-[0.2em] text-gold">
              View all
            </Link>
          </div>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {featured.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-5 sm:py-20 md:px-8">
        <p className="eyebrow">Why RAHZAR</p>
        <div className="mt-8 grid gap-px bg-gold/15 sm:grid-cols-2 lg:grid-cols-4">
          {reasons.map((reason) => (
            <article key={reason.title} className="bg-ink p-6">
              <reason.icon strokeWidth={1.25} className="h-6 w-6 text-gold" />
              <h3 className="mt-5 font-serif text-2xl text-ivory">{reason.title}</h3>
              <p className="mt-3 text-sm leading-7 text-ivory/65">{reason.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="border-t border-gold/15">
        <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-16 sm:px-5 sm:py-20 md:grid-cols-[0.8fr_1.2fr] md:px-8">
          <p className="eyebrow">The house</p>
          <div>
            <h2 className="font-serif text-[clamp(1.85rem,6vw,3rem)] leading-tight text-ivory">
              Premium Arabian and international perfumes, made approachable through carefully
              prepared decants.
            </h2>
            <p className="mt-6 max-w-2xl text-base leading-8 text-ivory/70">
              RAHZAR is a fragrance destination. We present original scents in smaller sizes so a
              signature can be discovered, worn, and kept close — without leaving the character of
              the perfume behind.
            </p>
            <Link href="/about" className="btn-line mt-8">
              About Us
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
