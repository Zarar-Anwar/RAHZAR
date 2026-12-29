import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Outfit } from "next/font/google";
import { ChatbotWidget } from "@/components/chatbot/ChatbotWidget";
import { Footer } from "@/components/Footer";
import { GoogleTag } from "@/components/GoogleTag";
import { JsonLd } from "@/components/JsonLd";
import { MaintenanceNotice } from "@/components/MaintenanceNotice";
import { Navbar } from "@/components/Navbar";
import { CartProvider } from "@/context/CartProvider";
import { CatalogProvider } from "@/context/CatalogProvider";
import { ReviewsProvider } from "@/context/ReviewsProvider";
import {
  BRAND_HERO_ALT,
  BRAND_HERO_IMAGE,
  defaultDescription,
  defaultTitle,
  brandJsonLd,
  decentCollectionJsonLd,
  organizationJsonLd,
  SITE_NAME,
  SITE_URL,
  siteKeywords,
  websiteJsonLd,
} from "@/lib/seo";
import "./globals.css";

const outfit = Outfit({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-outfit",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-cormorant",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#fff8f0",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: defaultTitle,
    template: `%s | ${SITE_NAME}`,
  },
  description: defaultDescription,
  applicationName: SITE_NAME,
  keywords: siteKeywords,
  authors: [{ name: SITE_NAME, url: SITE_URL }],
  creator: SITE_NAME,
  alternates: { canonical: SITE_URL },
  openGraph: {
    type: "website",
    locale: "en_PK",
    url: SITE_URL,
    siteName: SITE_NAME,
    title: defaultTitle,
    description: defaultDescription,
    images: [
      {
        url: BRAND_HERO_IMAGE,
        width: 1024,
        height: 1024,
        alt: BRAND_HERO_ALT,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: defaultTitle,
    description: defaultDescription,
    images: [BRAND_HERO_IMAGE],
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en-PK"
      data-scroll-behavior="smooth"
      className={`${outfit.variable} ${cormorant.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <JsonLd data={[organizationJsonLd(), brandJsonLd(), decentCollectionJsonLd(), websiteJsonLd()]} />
        <a href="#main-content" className="skip-link">
          Skip to content
        </a>
        <GoogleTag />
        <CatalogProvider>
          <ReviewsProvider>
            <CartProvider>
              <Navbar />
              <MaintenanceNotice />
              <main id="main-content" className="flex-1">
                {children}
              </main>
              <Footer />
              <ChatbotWidget />
            </CartProvider>
          </ReviewsProvider>
        </CatalogProvider>
      </body>
    </html>
  );
}