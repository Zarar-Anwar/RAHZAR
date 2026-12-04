import type { Category } from "@/config/site";
import type { DecantSize } from "@/lib/types";

export type ChatRole = "bot" | "user";

export type ChatAction =
  | { type: "menu" }
  | { type: "buy" }
  | { type: "buy-category"; category: Category }
  | { type: "select-product"; productId: string }
  | { type: "select-size"; productId: string; size: DecantSize }
  | { type: "add-cart"; productId: string; size: DecantSize }
  | { type: "recommend" }
  | { type: "recommend-category"; category: Category }
  | { type: "recommend-occasion"; occasion: string }
  | { type: "recommend-pick"; productId: string }
  | { type: "cart" }
  | { type: "payment" }
  | { type: "delivery" }
  | { type: "complaint" }
  | { type: "feedback" }
  | { type: "submit-note"; kind: "complaint" | "feedback"; text: string }
  | { type: "contact" }
  | { type: "unknown" };

export type ChatOption = {
  id: string;
  label: string;
  action: ChatAction;
};

export type ChatLink = {
  href: string;
  label: string;
};

export type ChatMessage = {
  id: string;
  role: ChatRole;
  text: string;
  options?: ChatOption[];
  links?: ChatLink[];
};

export type ChatStep =
  | "welcome"
  | "buy-category"
  | "buy-product"
  | "buy-size"
  | "recommend-category"
  | "recommend-occasion"
  | "recommend-perfume"
  | "complaint"
  | "feedback"
  | "idle";

export type StoredNote = {
  kind: "complaint" | "feedback";
  text: string;
};

export type Conversation = {
  seq: number;
  step: ChatStep;
  messages: ChatMessage[];
  category?: Category;
  occasion?: string;
  productId?: string;
  notes: StoredNote[];
};

export const CHAT_STORAGE_KEY = "rahzar-chat";

export const WELCOME_TEXT = `Welcome to RAHZAR!

Discover your signature fragrance with us.

How can we assist you today?`;
