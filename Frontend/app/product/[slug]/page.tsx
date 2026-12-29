import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import { ProductDetail } from "@/components/ProductDetail";
import { getProductBySlug, products } from "@/data/products";
import { breadcrumbJsonLd, pageMetadata, productJsonLd, productKeywords } from "@/lib/seo";

export function generateStaticParams() {
  return products.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) return { title: "Perfume" };
  return pageMetadata({
    title: `${product.brand} ${product.name} Perfume`,
    description: product.description,
    keywords: productKeywords(product),
    path: `/product/${product.slug}`,
    image: product.imageOriginal || product.image,
  });
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) notFound();
  return (
    <>
      <JsonLd
        data={[
          productJsonLd(product),
          breadcrumbJsonLd([
            { name: "RAHZAR Perfumes", path: "/" },
            { name: "Shop", path: "/shop" },
            { name: `${product.brand} ${product.name}`, path: `/product/${product.slug}` },
          ]),
        ]}
      />
      <ProductDetail product={product} />
    </>
  );
}