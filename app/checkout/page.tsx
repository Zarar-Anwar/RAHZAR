import type { Metadata } from "next";
import { CheckoutScreen } from "@/components/CheckoutScreen";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Enter delivery details for a RAHZAR order paid by bank transfer.",
};

export default function CheckoutPage() {
  return <CheckoutScreen />;
}
