import Link from "next/link";
import { products } from "@/data/products";
import {
  BRAND_HERO_ALT,
  BRAND_HERO_IMAGE,
  RAHZAR_DECENT_COLLECTION,
} from "@/lib/seo";

export function HomeBlackCollection() {
  return (
    <section
      id="rahzar-collection"
      className="black-collection-band scroll-mt-24"
      aria-labelledby="black-collection-heading"
    >
      <div className="mx-auto grid w-full max-w-6xl items-center gap-10 px-4 py-16 sm:px-5 sm:py-20 md:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
        <div>
          <p className="eyebrow-light">{RAHZAR_DECENT_COLLECTION}</p>
          <h2
            id="black-collection-heading"
            className="title-serif mt-5 text-[clamp(2rem,6vw,3.25rem)] leading-tight text-matte"
          >
            Black &amp; gold RAHZAR perfume decants
          </h2>
          <p className="mt-6 text-base leading-8 text-matte/78 md:text-lg">
            Every RAHZAR pour ships in matte-black packaging with gold foil labels — the same
            look you see in our Fine Fragrances collection. Original juice from sealed bottles,
            filled by hand in Pakistan.
          </p>
          <ul className="mt-8 grid gap-2 sm:grid-cols-2">
            {products.map((product) => (
              <li key={product.id}>
                <Link
                  href={`/product/${product.slug}`}
                  className="black-collection-link"
                >
                  <span className="font-medium text-gold-light">{product.brand}</span>{" "}
                  <span className="text-matte/90">{product.name}</span>
                  <span className="sr-only"> perfume decant</span>
                </Link>
              </li>
            ))}
          </ul>
          <Link href="/shop" className="btn-gold mt-10">
            Shop the collection
          </Link>
        </div>
        <figure className="mx-auto w-full max-w-lg lg:max-w-none">
          <div className="black-collection-frame">
            <img
              src={BRAND_HERO_IMAGE}
              alt={BRAND_HERO_ALT}
              width={1024}
              height={1024}
              loading="lazy"
              decoding="async"
              className="hero-collection-img brightness-[1.02] contrast-[1.04]"
            />
          </div>
          <figcaption className="mt-4 text-center text-[11px] leading-6 tracking-[0.14em] text-matte/55 uppercase lg:text-left">
            {RAHZAR_DECENT_COLLECTION} · 5ml · 10ml · 15ml · 100ml
          </figcaption>
        </figure>
      </div>
    </section>
  );
}