import type { Metadata } from "next";
import { CartScreen } from "@/components/CartScreen";

export const metadata: Metadata = {
  title: "Cart",
  description: "Review your RAHZAR decants, quantities, and order total.",
};

export default function CartPage() {
  return <CartScreen />;
}
