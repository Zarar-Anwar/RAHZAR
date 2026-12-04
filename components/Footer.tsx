import Link from "next/link";
import { Logo } from "@/components/Logo";
import { SocialLinks } from "@/components/SocialLinks";
import { siteConfig } from "@/config/site";
import { formatPkr } from "@/lib/pricing";

const links = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Shop" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
  { href: "/cart", label: "Cart" },
] as const;

export function Footer() {
  return (
    <footer className="mt-auto border-t border-gold/20 bg-ink">
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-14 sm:px-5 md:grid-cols-[1.4fr_1fr_1fr] md:px-8">
        <div>
          <Logo />
          <p className="mt-5 max-w-sm text-sm leading-7 text-ivory/70">
            Original Arabian and international fragrances, prepared as refined decants.
            Delivery is {formatPkr(siteConfig.deliveryCharge)} per order.
          </p>
        </div>
        <div>
          <p className="eyebrow">Explore</p>
          <ul className="mt-4 space-y-3">
            {links.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="text-sm text-ivory/75 transition duration-300 hover:text-gold"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="eyebrow">Follow</p>
          <SocialLinks className="mt-4" />
        </div>
      </div>
      <div className="border-t border-gold/15">
        <p className="mx-auto w-full max-w-6xl px-4 py-5 pb-[calc(5.5rem+env(safe-area-inset-bottom))] text-xs tracking-[0.14em] text-ivory/50 uppercase sm:px-5 md:px-8">
          © {siteConfig.copyrightYear} RAHZAR. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
