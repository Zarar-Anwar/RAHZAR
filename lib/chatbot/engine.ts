import type { CartItem } from "@/lib/types";
import {
  askNote,
  categoryOptions,
  confirmAdd,
  findProduct,
  recommendProduct,
  saveNote,
  showCart,
  showCategory,
  showContact,
  showDelivery,
  showMenu,
  showOccasions,
  showPayment,
  showPerfumeChoices,
  showSizeChoice,
  showSizes,
  showUnknown,
  welcomeConversation,
  withMessages,
} from "@/lib/chatbot/flows";
import { isKeywordPhrase, matchKeyword } from "@/lib/chatbot/keywordMatcher";
import { CHAT_STORAGE_KEY, type ChatAction, type Conversation } from "@/lib/chatbot/types";

export function createConversation() {
  return welcomeConversation();
}

export function actionFromText(conversation: Conversation, text: string): ChatAction {
  const keyword = matchKeyword(text);
  const takingNote = conversation.step === "complaint" || conversation.step === "feedback";

  if (takingNote) {
    if (keyword && isKeywordPhrase(text)) return keyword;
    const kind = conversation.step === "feedback" ? "feedback" : "complaint";
    return { type: "submit-note", kind, text };
  }

  return keyword ?? { type: "unknown" };
}

export function applyAction(
  conversation: Conversation,
  action: ChatAction,
  items: CartItem[],
  label: string,
): Conversation {
  switch (action.type) {
    case "menu":
      return showMenu(conversation, label);
    case "buy":
      return withMessages(conversation, "buy-category", {}, [
        { role: "user", text: label },
        {
          role: "bot",
          text: "Which fragrance edit would you like to see?",
          options: categoryOptions("buy"),
        },
      ]);
    case "buy-category":
      return showCategory(
        conversation,
        action.category,
        action.category === "Men"
          ? "Men's Fragrances"
          : action.category === "Women"
            ? "Women's Fragrances"
            : "Unisex Fragrances",
        label,
      );
    case "select-product": {
      const product = findProduct(action.productId);
      return product ? showSizes(conversation, product, label) : showUnknown(conversation, label);
    }
    case "select-size": {
      const product = findProduct(action.productId);
      return product
        ? showSizeChoice(conversation, product, action.size, label)
        : showUnknown(conversation, label);
    }
    case "add-cart": {
      const product = findProduct(action.productId);
      return product
        ? confirmAdd(conversation, product, action.size, label)
        : showUnknown(conversation, label);
    }
    case "recommend":
      return withMessages(conversation, "recommend-category", {}, [
        { role: "user", text: label },
        {
          role: "bot",
          text: "Which fragrance edit should I recommend from?",
          options: categoryOptions("recommend"),
        },
      ]);
    case "recommend-category":
      return showOccasions(conversation, action.category, label);
    case "recommend-occasion":
      return showPerfumeChoices(conversation, action.occasion, label);
    case "recommend-pick":
      return recommendProduct(conversation, action.productId, label);
    case "cart":
      return showCart(conversation, items, label);
    case "payment":
      return showPayment(conversation, label);
    case "delivery":
      return showDelivery(conversation, label);
    case "complaint":
      return askNote(conversation, "complaint", label);
    case "feedback":
      return askNote(conversation, "feedback", label);
    case "submit-note":
      return saveNote(conversation, action.kind, action.text);
    case "contact":
      return showContact(conversation, label);
    default:
      return showUnknown(conversation, label);
  }
}

export function loadConversation(raw: string | null): Conversation {
  if (!raw) return createConversation();
  try {
    const parsed = JSON.parse(raw) as Conversation;
    if (!parsed || !Array.isArray(parsed.messages) || parsed.messages.length === 0) {
      return createConversation();
    }
    return {
      ...createConversation(),
      ...parsed,
      notes: Array.isArray(parsed.notes) ? parsed.notes : [],
      messages: parsed.messages,
    };
  } catch {
    return createConversation();
  }
}

export function saveConversation(conversation: Conversation) {
  localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(conversation));
}
