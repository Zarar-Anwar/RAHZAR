import type { Metadata } from "next";
import { CheckoutScreen } from "@/components/CheckoutScreen";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Perfume Checkout",
  description: "Enter delivery details for a RAHZAR perfume order paid by bank transfer.",
  path: "/checkout",
  index: false,
});

export default function CheckoutPage() {
  return <CheckoutScreen />;
}
