"use client";

import { Menu, ShoppingBag, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Logo } from "@/components/Logo";
import { useCart } from "@/context/CartProvider";

const links = [
  { href: "/", label: "Home" },
  { href: "/#rahzar-collection", label: "Collection" },
  { href: "/shop", label: "Shop" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
] as const;

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  if (href.startsWith("/#")) return pathname === "/";
  if (href === "/shop") {
    return pathname.startsWith("/shop") || pathname.startsWith("/product");
  }
  return pathname.startsWith(href);
}

export function Navbar() {
  const pathname = usePathname();
  const { count } = useCart();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const onHero = pathname === "/";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const solid = scrolled || !onHero || open;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition duration-300 ${
        solid
          ? "border-b border-gold/30 bg-matte/88 shadow-[0_8px_30px_rgba(26,20,16,0.06)] backdrop-blur-lg"
          : "bg-gradient-to-b from-matte/55 to-transparent"
      }`}
    >
      <nav className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4 sm:h-20 sm:px-5 md:px-8">
        <Link href="/" aria-label="RAHZAR home" className="relative z-10">
          <Logo />
        </Link>

        <ul className="hidden items-center gap-7 md:flex lg:gap-8">
          {links.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                data-active={isActive(pathname, link.href)}
                className={`nav-link ${isActive(pathname, link.href) ? "text-gold" : "text-ink/75"}`}
              >
                {link.label}
              </Link>
            </li>
          ))}
          <li className="ml-2 hidden lg:block">
            <Link href="/shop" className="btn-gold px-5 py-2.5 text-[10px]">
              Shop now
            </Link>
          </li>
        </ul>

        <div className="relative z-10 flex items-center gap-2">
          <Link
            href="/cart"
            aria-label={`Shopping cart, ${count} items`}
            className="relative flex h-11 w-11 items-center justify-center rounded-full text-ink transition duration-300 hover:bg-soft/80 hover:text-gold"
          >
            <ShoppingBag strokeWidth={1.5} className="h-5 w-5" />
            {count > 0 ? (
              <span className="absolute top-0.5 right-0 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-gold px-1 text-[10px] font-semibold text-matte shadow-sm">
                {count}
              </span>
            ) : null}
          </Link>
          <button
            type="button"
            className="flex h-11 w-11 items-center justify-center text-ink md:hidden"
            aria-expanded={open}
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <X strokeWidth={1.5} /> : <Menu strokeWidth={1.5} />}
          </button>
        </div>
      </nav>

      {open ? (
        <div className="page-hero-band fixed inset-0 top-16 z-40 overflow-y-auto sm:top-20 md:hidden">
          <ul className="flex flex-col px-5 py-6 pb-[calc(6rem+env(safe-area-inset-bottom))]">
            {links.map((link) => (
              <li key={link.href} className="border-b border-gold/15">
                <Link
                  href={link.href}
                  className="block py-5 font-serif text-3xl text-ink"
                >
                  {link.label}
                </Link>
              </li>
            ))}
            <li className="pt-6">
              <Link href="/cart" className="btn-line w-full">
                Cart{count > 0 ? ` (${count})` : ""}
              </Link>
            </li>
          </ul>
        </div>
      ) : null}
    </header>
  );
}
