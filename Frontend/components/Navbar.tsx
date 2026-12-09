"use client";

import { Menu, ShoppingBag, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Logo } from "@/components/Logo";
import { useCart } from "@/context/CartProvider";

const links = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Shop" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
] as const;

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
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
        solid ? "border-b border-gold/20 bg-ink/95 backdrop-blur" : "bg-transparent"
      }`}
    >
      <nav className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4 sm:h-20 sm:px-5 md:px-8">
        <Link href="/" aria-label="RAHZAR home" className="relative z-10">
          <Logo />
        </Link>

        <ul className="hidden items-center gap-8 md:flex">
          {links.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className={`text-[11px] uppercase tracking-[0.24em] transition duration-300 hover:text-gold ${
                  isActive(pathname, link.href) ? "text-gold" : "text-ivory/80"
                }`}
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="relative z-10 flex items-center gap-2">
          <Link
            href="/cart"
            aria-label={`Shopping cart, ${count} items`}
            className="relative flex h-11 w-11 items-center justify-center text-ivory transition duration-300 hover:text-gold"
          >
            <ShoppingBag strokeWidth={1.5} className="h-5 w-5" />
            {count > 0 ? (
              <span className="absolute top-1 right-0 flex h-4 min-w-4 items-center justify-center bg-gold px-1 text-[10px] font-medium text-ink">
                {count}
              </span>
            ) : null}
          </Link>
          <button
            type="button"
            className="flex h-11 w-11 items-center justify-center text-ivory md:hidden"
            aria-expanded={open}
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <X strokeWidth={1.5} /> : <Menu strokeWidth={1.5} />}
          </button>
        </div>
      </nav>

      {open ? (
        <div className="fixed inset-0 top-16 z-40 overflow-y-auto bg-ink sm:top-20 md:hidden">
          <ul className="flex flex-col px-5 py-6 pb-[calc(6rem+env(safe-area-inset-bottom))]">
            {links.map((link) => (
              <li key={link.href} className="border-b border-gold/15">
                <Link
                  href={link.href}
                  className="block py-5 font-serif text-3xl text-ivory"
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
