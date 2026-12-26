import type { Category } from "@/config/site";

export const DECANT_SIZES = ["5ml", "10ml", "15ml", "100ml"] as const;

export type DecantSize = (typeof DECANT_SIZES)[number];

export type Product = {
  id: string;
  slug: string;
  brand: string;
  name: string;
  category: Category;
  description: string;
  /** Active display URL (theme at build; may be overridden client-side). */
  image: string;
  imageTheme?: string;
  imageOriginal?: string;
  featured: boolean;
  sizes: Record<DecantSize, number>;
  stock?: Record<DecantSize, number>;
  /** Original listing count per size (remaining + paid sales). */
  stockListed?: Record<DecantSize, number>;
  unitsSold?: number;
};

export type CartItem = {
  productId: string;
  size: DecantSize;
  quantity: number;
};

export type CustomerDetails = {
  fullName: string;
  mobile: string;
  whatsapp: string;
  address: string;
  city: string;
  notes: string;
};

export type OrderLine = {
  productId: string;
  slug: string;
  name: string;
  brand: string;
  size: DecantSize;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
};

/** Frontend order snapshot. Payment is never marked complete here. */
export type PendingOrder = {
  reference: string;
  createdAt: string;
  status: "awaiting_payment";
  customer: CustomerDetails;
  items: OrderLine[];
  subtotal: number;
  delivery: number;
  total: number;
};
