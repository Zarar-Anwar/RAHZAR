import type { Metadata } from "next";
import { PaymentScreen } from "@/components/PaymentScreen";

export const metadata: Metadata = {
  title: "Thank you",
  description: "Your RAHZAR order has been received. Transfer the amount, then send your payment screenshot.",
};

export default function PaymentPage() {
  return <PaymentScreen />;
}
