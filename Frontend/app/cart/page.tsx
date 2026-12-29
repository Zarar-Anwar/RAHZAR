import type { Metadata } from "next";
import { CartScreen } from "@/components/CartScreen";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Perfume Cart",
  description: "Review your RAHZAR perfume decants, quantities, and order total.",
  path: "/cart",
  index: false,
});

export default function CartPage() {
  return <CartScreen />;
}
