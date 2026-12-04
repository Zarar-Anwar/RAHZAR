import type { ChatAction } from "@/lib/chatbot/types";

const RULES: { pattern: RegExp; action: ChatAction }[] = [
  { pattern: /\b(main menu|menu)\b/i, action: { type: "menu" } },
  { pattern: /\b(complaint|complaints|issue|problem)\b/i, action: { type: "complaint" } },
  { pattern: /\b(feedback|review)\b/i, action: { type: "feedback" } },
  { pattern: /\b(payment|bank|transfer|iban)\b/i, action: { type: "payment" } },
  { pattern: /\b(delivery|shipping)\b/i, action: { type: "delivery" } },
  { pattern: /\b(cart|total|bill)\b/i, action: { type: "cart" } },
  { pattern: /\b(recommend|recommendation|suggest)\b/i, action: { type: "recommend" } },
  { pattern: /\b(women(?:'s)?|womens)\b/i, action: { type: "buy-category", category: "Women" } },
  { pattern: /\b(men(?:'s)?|mens)\b/i, action: { type: "buy-category", category: "Men" } },
  { pattern: /\bunisex\b/i, action: { type: "buy-category", category: "Unisex" } },
  { pattern: /\b(perfume|buy|purchase)\b/i, action: { type: "buy" } },
  { pattern: /\b(contact|team)\b/i, action: { type: "contact" } },
  { pattern: /\b(hello|hi|hey|salam|salaam|assalam)\b/i, action: { type: "menu" } },
];

export function matchKeyword(text: string): ChatAction | null {
  const value = text.trim();
  if (!value) return null;
  const rule = RULES.find((entry) => entry.pattern.test(value));
  return rule ? rule.action : null;
}

export function isKeywordPhrase(text: string) {
  const value = text.trim();
  if (!value || value.split(/\s+/).length > 4) return false;
  return matchKeyword(value) !== null;
}
