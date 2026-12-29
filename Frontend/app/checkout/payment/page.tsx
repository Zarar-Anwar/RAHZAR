import type { Metadata } from "next";
import { PaymentScreen } from "@/components/PaymentScreen";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "RAHZAR perfume order received",
  description:
    "Your RAHZAR perfume order has been received. Transfer the amount, then send your payment screenshot.",
  path: "/checkout/payment",
  index: false,
});

export default function PaymentPage() {
  return <PaymentScreen />;
}
