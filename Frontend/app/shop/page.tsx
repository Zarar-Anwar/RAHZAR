import type { Metadata } from "next";
import { Suspense } from "react";
import { JsonLd } from "@/components/JsonLd";
import { PageIntro } from "@/components/PageIntro";
import { ShopCatalog } from "@/components/ShopCatalog";
import { products } from "@/data/products";
import { breadcrumbJsonLd, itemListJsonLd, pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Shop Perfume Decants",
  description:
    "Shop RAHZAR perfume decants online in Pakistan. Buy Afnan 9PM, Rasasi Hawas Ice, Lattafa Yara, The Kingdom, Khamrah Qahwa, and Ahmed Al Maghribi Kaaf in 5ml, 10ml, 15ml, and 100ml.",
  path: "/shop",
});

export default function ShopPage() {
  return (
    <>
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: "RAHZAR Perfumes", path: "/" },
            { name: "Shop perfume decants", path: "/shop" },
          ]),
          itemListJsonLd(products, "/shop"),
          {
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            name: "Shop RAHZAR perfume decants",
            description:
              "Original perfumes from Afnan, Lattafa, Rasasi, and Ahmed Al Maghribi sold as decants in Pakistan.",
            url: "https://rahzarperfumes.pk/shop",
            isPartOf: { "@id": "https://rahzarperfumes.pk/#website" },
          },
        ]}
      />
      <PageIntro
        eyebrow="RAHZAR perfume shop"
        title="Shop perfume decants"
        text="Search original perfumes, filter by house or category, and choose a 5ml, 10ml, 15ml, or 100ml size."
      />
      <Suspense fallback={<p className="px-5 py-10 text-sm text-ink/60">Loading the collection…</p>}>
        <ShopCatalog />
      </Suspense>
    </>
  );
}
