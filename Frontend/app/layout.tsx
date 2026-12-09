import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Outfit } from "next/font/google";
import { ChatbotWidget } from "@/components/chatbot/ChatbotWidget";
import { Footer } from "@/components/Footer";
import { GoogleTag } from "@/components/GoogleTag";
import { MaintenanceNotice } from "@/components/MaintenanceNotice";
import { Navbar } from "@/components/Navbar";
import { siteConfig } from "@/config/site";
import { CartProvider } from "@/context/CartProvider";
import { CatalogProvider } from "@/context/CatalogProvider";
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
  themeColor: "#080808",
};

export const metadata: Metadata = {
  title: {
    default: "RAHZAR",
    template: "RAHZAR",
  },
  description: siteConfig.description,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${outfit.variable} ${cormorant.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <GoogleTag />
        <CatalogProvider>
          <CartProvider>
            <Navbar />
            <MaintenanceNotice />
            <main className="flex-1">{children}</main>
            <Footer />
            <ChatbotWidget />
          </CartProvider>
        </CatalogProvider>
      </body>
    </html>
  );
}
