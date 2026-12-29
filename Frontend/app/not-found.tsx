import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "RAHZAR perfume page not found",
  description: "This RAHZAR perfume page was not found. Return to the shop for original perfume decants.",
  path: "/404",
  index: false,
});

export default function NotFound() {
  return (
    <div className="page-hero-band flex min-h-[72vh] flex-col justify-center">
      <div className="relative mx-auto w-full max-w-3xl px-4 py-24 sm:px-5 md:px-8">
        <p className="eyebrow">404</p>
        <h1 className="title-serif mt-5 text-[clamp(2.25rem,8vw,3.25rem)]">
          This RAHZAR perfume page was not found.
        </h1>
        <p className="section-intro mt-5">
          The scent you followed may have moved. Return to the collection or message us on WhatsApp.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/" className="btn-gold">
            Return home
          </Link>
          <Link href="/shop" className="btn-line">
            Shop collection
          </Link>
        </div>
      </div>
    </div>
  );
}
