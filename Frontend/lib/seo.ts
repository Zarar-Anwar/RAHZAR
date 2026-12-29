import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import type { Product } from "@/lib/types";
import { fromPrice } from "@/lib/pricing";

export const SITE_URL = "https://rahzarperfumes.pk";
export const SITE_NAME = "RAHZAR Perfumes";

export const BRAND_HERO_IMAGE = "/images/brand/rahzar-perfume-collection.jpg";
export const BRAND_HERO_ALT =
  "RAHZAR Fine Fragrances original perfume decant collection in Pakistan: Afnan 9PM, Lattafa The Kingdom, Lattafa Yara, Rasasi Hawas Ice, Ahmed Al Maghribi Kaaf, and Lattafa Khamrah Qahwa.";

export const defaultTitle = "RAHZAR Perfumes | Original Perfume Decants in Pakistan";
export const defaultDescription =
  "Shop RAHZAR Perfumes online in Pakistan. Original perfume decants from Afnan 9PM, Rasasi Hawas Ice, Lattafa Yara, Lattafa The Kingdom, Lattafa Khamrah Qahwa, and Ahmed Al Maghribi Kaaf in 5ml, 10ml, 15ml, and 100ml with nationwide delivery.";

export const catalogPerfumeNames = [
  "Afnan 9PM",
  "Rasasi Hawas Ice",
  "Ahmed Al Maghribi Kaaf",
  "Lattafa Khamrah Qahwa",
  "Lattafa The Kingdom",
  "Lattafa Yara",
] as const;

export const siteKeywords = [
  "RAHZAR",
  "RAHZAR Perfumes",
  "RAHZAR perfume",
  "RAHZAR Fine Fragrances",
  "perfumes",
  "perfumes Pakistan",
  "perfume shop Pakistan",
  "perfume decants",
  "perfume decants Pakistan",
  "original perfumes",
  "original perfume decants",
  "buy perfume online Pakistan",
  "Arabian perfumes Pakistan",
  "Lattafa perfume",
  "Lattafa Yara",
  "Lattafa Khamrah Qahwa",
  "Lattafa The Kingdom",
  "Afnan 9PM",
  "Afnan 9PM perfume",
  "Rasasi Hawas Ice",
  "Hawas Ice perfume",
  "Ahmed Al Maghribi Kaaf",
  "Kaaf perfume",
];

export function absoluteUrl(path = "/") {
  if (path.startsWith("http")) return path;
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

export function brandImageObject(name = BRAND_HERO_ALT) {
  return {
    "@type": "ImageObject" as const,
    url: absoluteUrl(BRAND_HERO_IMAGE),
    contentUrl: absoluteUrl(BRAND_HERO_IMAGE),
    name,
    caption: name,
    representativeOfPage: true,
  };
}

export function pageMetadata({
  title,
  description,
  path,
  image = BRAND_HERO_IMAGE,
  index = true,
  keywords = siteKeywords,
}: {
  title: string;
  description: string;
  path: string;
  image?: string;
  index?: boolean;
  keywords?: string[];
}): Metadata {
  const url = absoluteUrl(path);
  const imageUrl = absoluteUrl(image);
  const fullTitle = title.includes(SITE_NAME) ? title : `${title} | ${SITE_NAME}`;
  const imageAlt = path === "/" ? BRAND_HERO_ALT : `${title} | RAHZAR Perfumes`;
  return {
    title,
    description,
    keywords,
    alternates: { canonical: url },
    robots: index ? { index: true, follow: true } : { index: false, follow: false },
    openGraph: {
      type: "website",
      locale: "en_PK",
      url,
      siteName: SITE_NAME,
      title: fullTitle,
      description,
      images: [{ url: imageUrl, width: 1024, height: 1024, alt: imageAlt }],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [imageUrl],
    },
  };
}

export function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${SITE_URL}/#organization`,
    name: SITE_NAME,
    alternateName: ["RAHZAR", "RAHZAR perfume", "RAHZAR Fine Fragrances"],
    url: SITE_URL,
    logo: brandImageObject("RAHZAR Perfumes logo and fragrance collection"),
    image: absoluteUrl(BRAND_HERO_IMAGE),
    description: defaultDescription,
    areaServed: "PK",
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer service",
      telephone: siteConfig.whatsappNumber || undefined,
      availableLanguage: ["English", "Urdu"],
    },
    sameAs: [siteConfig.social.instagram, siteConfig.social.facebook, siteConfig.social.tiktok].filter(
      Boolean,
    ),
  };
}

export function websiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    name: SITE_NAME,
    alternateName: "RAHZAR",
    url: SITE_URL,
    description: defaultDescription,
    inLanguage: "en-PK",
    publisher: { "@id": `${SITE_URL}/#organization` },
    potentialAction: {
      "@type": "SearchAction",
      target: `${SITE_URL}/shop?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };
}

export function homepageJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${SITE_URL}/#webpage`,
    url: SITE_URL,
    name: defaultTitle,
    description: defaultDescription,
    inLanguage: "en-PK",
    isPartOf: { "@id": `${SITE_URL}/#website` },
    about: {
      "@type": "Thing",
      name: "RAHZAR original perfume decants",
      description: catalogPerfumeNames.join(", "),
    },
    primaryImageOfPage: brandImageObject(),
  };
}

export function storeJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Store",
    "@id": `${SITE_URL}/#store`,
    name: SITE_NAME,
    url: SITE_URL,
    description: defaultDescription,
    image: absoluteUrl(BRAND_HERO_IMAGE),
    logo: absoluteUrl(BRAND_HERO_IMAGE),
    telephone: siteConfig.whatsappNumber || undefined,
    areaServed: "Pakistan",
    priceRange: "PKR",
    parentOrganization: { "@id": `${SITE_URL}/#organization` },
  };
}

export function productJsonLd(product: Product) {
  const priced = Object.values(product.sizes).filter((value) => value > 0);
  const price = fromPrice(product);
  const productName = `${product.brand} ${product.name} Perfume`;
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: productName,
    description: product.description,
    image: absoluteUrl(product.imageOriginal || product.image),
    brand: { "@type": "Brand", name: product.brand },
    manufacturer: { "@type": "Brand", name: product.brand },
    sku: product.id,
    mpn: product.id,
    category: `${product.category} perfume`,
    keywords: [
      "RAHZAR",
      "RAHZAR Perfumes",
      productName,
      `${product.name} perfume`,
      `${product.brand} perfume decant`,
      "perfume decants Pakistan",
    ].join(", "),
    offers: {
      "@type": "AggregateOffer",
      priceCurrency: "PKR",
      lowPrice: price,
      highPrice: priced.length > 0 ? Math.max(...priced) : price,
      offerCount: priced.length,
      availability: "https://schema.org/InStock",
      url: absoluteUrl(`/product/${product.slug}`),
      seller: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
    },
  };
}

export function itemListJsonLd(products: Product[], path = "/shop") {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "RAHZAR perfume decants",
    description: "Original perfumes sold as decants by RAHZAR Perfumes in Pakistan.",
    url: absoluteUrl(path),
    numberOfItems: products.length,
    itemListElement: products.map((product, index) => ({
      "@type": "ListItem",
      position: index + 1,
      url: absoluteUrl(`/product/${product.slug}`),
      name: `${product.brand} ${product.name} perfume`,
      item: {
        "@type": "Product",
        name: `${product.brand} ${product.name} Perfume`,
        url: absoluteUrl(`/product/${product.slug}`),
      },
    })),
  };
}

export function faqJsonLd(items: { question: string; answer: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function productKeywords(product: Product) {
  return [
    "RAHZAR",
    "RAHZAR Perfumes",
    `${product.brand} ${product.name}`,
    `${product.brand} ${product.name} perfume`,
    `${product.name} perfume decant`,
    `${product.brand} perfume Pakistan`,
    "perfume decants Pakistan",
    "original perfume decant",
  ];
}