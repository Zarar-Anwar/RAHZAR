import type { Metadata } from "next";
import { Suspense } from "react";
import { JsonLd } from "@/components/JsonLd";
import { PageIntro } from "@/components/PageIntro";
import { ShopCatalog } from "@/components/ShopCatalog";
import { products } from "@/data/products";
import {
  breadcrumbJsonLd,
  decentCollectionJsonLd,
  itemListJsonLd,
  pageMetadata,
  RAHZAR_DECENT_COLLECTION,
  shopPageKeywords,
} from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Shop Perfume Decants",
  description:
    "Shop the RAHZAR Decent Collection online in Pakistan. Original Afnan 9PM, Rasasi Hawas Ice, Lattafa Yara, The Kingdom, Khamrah Qahwa, and Ahmed Al Maghribi Kaaf in black & gold decants — 5ml, 10ml, 15ml, and 100ml.",
  path: "/shop",
  keywords: shopPageKeywords,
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
          decentCollectionJsonLd(),
          {
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            name: `Shop ${RAHZAR_DECENT_COLLECTION}`,
            description:
              "Original perfumes from Afnan, Lattafa, Rasasi, and Ahmed Al Maghribi in RAHZAR black and gold decants, Pakistan.",
            url: "https://rahzarperfumes.pk/shop",
            isPartOf: { "@id": "https://rahzarperfumes.pk/#website" },
          },
        ]}
      />
      <PageIntro
        eyebrow="RAHZAR perfume shop"
        title="Shop perfume decants"
        text="Browse the RAHZAR Decent Collection: search by perfume name, filter by house or category, and pick 5ml, 10ml, 15ml, or 100ml."
      />
      <Suspense fallback={<p className="px-5 py-10 text-sm text-ink/60">Loading the collection…</p>}>
        <ShopCatalog />
      </Suspense>
    </>
  );
}
