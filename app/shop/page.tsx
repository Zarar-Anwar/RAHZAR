import type { Metadata } from "next";
import { Suspense } from "react";
import { PageIntro } from "@/components/PageIntro";
import { ShopCatalog } from "@/components/ShopCatalog";

export const metadata: Metadata = {
  title: "Shop",
  description: "Browse RAHZAR perfume decants by house, category, and size.",
};

export default function ShopPage() {
  return (
    <>
      <PageIntro
        eyebrow="The collection"
        title="Shop"
        text="Search the house, filter by fragrance category, and choose a decant size on each perfume."
      />
      <Suspense fallback={<p className="px-5 py-10 text-sm text-ivory/60">Loading the collection…</p>}>
        <ShopCatalog />
      </Suspense>
    </>
  );
}
