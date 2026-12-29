"use client";

import Link from "next/link";
import { Logo } from "@/components/Logo";
import { SocialLinks } from "@/components/SocialLinks";
import { siteConfig } from "@/config/site";
import { products } from "@/data/products";
import { useCatalog } from "@/context/CatalogProvider";
import {
  getDeliveryCharge,
  getFreeDeliveryMinSubtotal,
  getFreeDeliveryReturningCustomers,
} from "@/lib/catalog-store";
import { formatPkr } from "@/lib/pricing";
import { whatsappHref } from "@/lib/whatsapp";

const links = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Shop" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
  { href: "/cart", label: "Cart" },
] as const;

export function Footer() {
  useCatalog();
  const deliveryFee = getDeliveryCharge();
  const freeAbove = getFreeDeliveryMinSubtotal();
  const returningOffer = getFreeDeliveryReturningCustomers();
  const whatsapp = siteConfig.whatsappNumber
    ? whatsappHref("Hello RAHZAR, I would like help choosing a fragrance.")
    : "";

  return (
    <footer className="mt-auto border-t border-gold/30 bg-gradient-to-b from-ivory/90 via-soft/70 to-blush/50">
      <div className="gold-rule mx-auto max-w-6xl opacity-60" />
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-14 sm:px-5 md:grid-cols-2 lg:grid-cols-[1.2fr_1fr_1fr_1fr] md:px-8">
        <div>
          <Logo />
          <p className="mt-5 max-w-sm text-sm leading-7 text-ink/70">
            RAHZAR Perfumes sells original perfume decants in Pakistan — Afnan 9PM, Rasasi Hawas
            Ice, Lattafa Yara, The Kingdom, Khamrah Qahwa, and Ahmed Al Maghribi Kaaf in 5ml, 10ml,
            15ml, and 100ml.
            Delivery {formatPkr(deliveryFee)} per order
            {freeAbove > 0 ? ` · Free at ${formatPkr(freeAbove)} and above` : ""}
            {returningOffer ? " · Free delivery on your next order after your first" : ""}.
          </p>
          {siteConfig.whatsappNumber ? (
            <p className="mt-3 text-sm text-ink/70">WhatsApp {siteConfig.whatsappNumber}</p>
          ) : null}
        </div>
        <div>
          <p className="eyebrow">Explore</p>
          <ul className="mt-4 space-y-3">
            {links.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="text-sm text-ink/75 transition duration-300 hover:text-gold"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="eyebrow">Perfumes</p>
          <ul className="mt-4 max-h-48 space-y-2 overflow-y-auto pr-1">
            {products.map((product) => (
              <li key={product.id}>
                <Link
                  href={`/product/${product.slug}`}
                  className="text-sm text-ink/75 transition duration-300 hover:text-gold"
                >
                  {product.brand} {product.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="eyebrow">Follow</p>
          <SocialLinks className="mt-4" />
          {whatsapp ? (
            <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="btn-gold mt-6 inline-flex">
              Chat on WhatsApp
            </a>
          ) : null}
        </div>
      </div>
      <div className="border-t border-gold/15">
        <p className="mx-auto w-full max-w-6xl px-4 py-5 pb-[calc(5.5rem+env(safe-area-inset-bottom))] text-xs tracking-[0.14em] text-ink/50 uppercase sm:px-5 md:px-8">
          © {siteConfig.copyrightYear} RAHZAR Perfumes. Original perfume decants in Pakistan.
        </p>
      </div>
    </footer>
  );
}
