import { siteConfig, type Category } from "@/config/site";
import {
  getCatalogProducts,
  getDeliveryCharge,
  getFreeDeliveryMinSubtotal,
  getProductFromCatalog,
} from "@/lib/catalog-store";
import { resolveCart } from "@/lib/cart";
import type { ChatLink, ChatMessage, ChatOption, Conversation } from "@/lib/chatbot/types";
import { WELCOME_TEXT } from "@/lib/chatbot/types";
import { formatPkr, orderTotals } from "@/lib/pricing";
import { DECANT_SIZES, type CartItem, type DecantSize, type Product } from "@/lib/types";
import { whatsappHref } from "@/lib/whatsapp";

const OCCASIONS = ["Daily wear", "Evening", "Gift", "Office"] as const;

export function nextId(conversation: Conversation) {
  return `m-${conversation.seq + 1}`;
}

export function withMessages(
  conversation: Conversation,
  step: Conversation["step"],
  extra: Partial<Conversation>,
  messages: Omit<ChatMessage, "id">[],
): Conversation {
  let seq = conversation.seq;
  const created = messages.map((message) => {
    seq += 1;
    return { ...message, id: `m-${seq}` };
  });
  return {
    ...conversation,
    ...extra,
    step,
    seq,
    messages: [...conversation.messages, ...created],
  };
}

export function menuOptions(): ChatOption[] {
  return [
    { id: "buy", label: "Buy a Perfume", action: { type: "buy" } },
    { id: "recommend", label: "Product Recommendations", action: { type: "recommend" } },
    { id: "cart", label: "Help with My Cart", action: { type: "cart" } },
    { id: "payment", label: "Order and Payment Information", action: { type: "payment" } },
    { id: "complaint", label: "Complaints", action: { type: "complaint" } },
    { id: "feedback", label: "Feedback", action: { type: "feedback" } },
    { id: "contact", label: "Contact Our Team", action: { type: "contact" } },
  ];
}

export function backOption(): ChatOption {
  return { id: "menu", label: "Main menu", action: { type: "menu" } };
}

export function categoryOptions(prefix: "buy" | "recommend"): ChatOption[] {
  const categories: { category: Category; label: string }[] = [
    { category: "Men", label: "Men's Fragrances" },
    { category: "Women", label: "Women's Fragrances" },
    { category: "Unisex", label: "Unisex Fragrances" },
  ];
  return [
    ...categories.map((item) => ({
      id: `${prefix}-${item.category}`,
      label: item.label,
      action:
        prefix === "buy"
          ? ({ type: "buy-category", category: item.category } as const)
          : ({ type: "recommend-category", category: item.category } as const),
    })),
    backOption(),
  ];
}

export function welcomeConversation(): Conversation {
  return {
    seq: 1,
    step: "welcome",
    notes: [],
    messages: [
      {
        id: "m-1",
        role: "bot",
        text: WELCOME_TEXT,
        options: menuOptions(),
      },
    ],
  };
}

function userLine(label: string): Omit<ChatMessage, "id"> {
  return { role: "user", text: label };
}

function productsIn(category: Category) {
  return getCatalogProducts().filter((product) => product.category === category);
}

function priceLine(product: Product) {
  return DECANT_SIZES.map((size) => `${size} ${formatPkr(product.sizes[size])}`).join(" · ");
}

export function showCategory(conversation: Conversation, category: Category, title: string, label = title) {
  const list = productsIn(category);
  const catalogue =
    list.length === 0
      ? "Nothing is listed in this edit yet."
      : list
          .map(
            (product) =>
              `${product.name} — ${product.brand}\n${product.description}\n${priceLine(product)}`,
          )
          .join("\n\n");

  return withMessages(
    conversation,
    "buy-product",
    { category, productId: undefined },
    [
      userLine(label),
      {
        role: "bot",
        text: `${title}\n\n${catalogue}`,
        options:
          list.length === 0
            ? [backOption()]
            : [
                ...list.map((product) => ({
                  id: product.id,
                  label: product.name,
                  action: { type: "select-product" as const, productId: product.id },
                })),
                backOption(),
              ],
      },
    ],
  );
}

export function showSizes(conversation: Conversation, product: Product, label = product.name) {
  return withMessages(conversation, "buy-size", { productId: product.id, category: product.category }, [
    userLine(label),
    {
      role: "bot",
      text: `${product.name} by ${product.brand}\n${product.description}\n\nChoose a decant size.`,
      options: [
        ...DECANT_SIZES.map((size) => ({
          id: `${product.id}-${size}`,
          label: `${size} · ${formatPkr(product.sizes[size])}`,
          action: { type: "select-size" as const, productId: product.id, size },
        })),
        backOption(),
      ],
    },
  ]);
}

export function showSizeChoice(
  conversation: Conversation,
  product: Product,
  size: DecantSize,
  label?: string,
) {
  const links: ChatLink[] = [
    { href: `/product/${product.slug}`, label: "View Product" },
  ];
  return withMessages(conversation, "buy-size", { productId: product.id }, [
    userLine(label ?? size),
    {
      role: "bot",
      text: `${product.name}\n${product.brand} · ${size} · ${formatPkr(product.sizes[size])}\n\n${product.description}`,
      links,
      options: [
        {
          id: `add-${product.id}-${size}`,
          label: "Add to Cart",
          action: { type: "add-cart", productId: product.id, size },
        },
        {
          id: "other-size",
          label: "Choose another size",
          action: { type: "select-product", productId: product.id },
        },
        backOption(),
      ],
    },
  ]);
}

export function confirmAdd(
  conversation: Conversation,
  product: Product,
  size: DecantSize,
  label = "Add to Cart",
) {
  return withMessages(conversation, "idle", { productId: product.id }, [
    userLine(label),
    {
      role: "bot",
      text: `${product.name} (${size}) is in your cart.`,
      links: [
        { href: "/cart", label: "Open cart" },
        { href: `/product/${product.slug}`, label: "View Product" },
      ],
      options: [backOption()],
    },
  ]);
}

export function showOccasions(conversation: Conversation, category: Category, label = categoryLabel(category)) {
  return withMessages(conversation, "recommend-occasion", { category }, [
    userLine(label),
    {
      role: "bot",
      text: "What occasion is this fragrance for?",
      options: [
        ...OCCASIONS.map((occasion) => ({
          id: occasion,
          label: occasion,
          action: { type: "recommend-occasion" as const, occasion },
        })),
        backOption(),
      ],
    },
  ]);
}

export function showPerfumeChoices(conversation: Conversation, occasion: string, label = occasion) {
  const category = conversation.category ?? "Unisex";
  const list = productsIn(category);
  return withMessages(conversation, "recommend-perfume", { occasion, category }, [
    userLine(label),
    {
      role: "bot",
      text: "Which perfume do you prefer, or shall I choose one from this edit?",
      options: [
        ...list.map((product) => ({
          id: `pick-${product.id}`,
          label: product.name,
          action: { type: "recommend-pick" as const, productId: product.id },
        })),
        {
          id: "surprise",
          label: "Surprise me",
          action: { type: "recommend-pick", productId: "surprise" },
        },
        backOption(),
      ],
    },
  ]);
}

export function recommendProduct(conversation: Conversation, productId: string, label?: string) {
  const category = conversation.category ?? "Unisex";
  const list = productsIn(category);
  const occasion = conversation.occasion ?? "Daily wear";
  const chosen =
    productId === "surprise"
      ? list.find((product) => product.featured) ?? list[0]
      : list.find((product) => product.id === productId) ??
          getProductFromCatalog(productId);

  if (!chosen) {
    return withMessages(conversation, "idle", {}, [
      userLine(label ?? "Surprise me"),
      {
        role: "bot",
        text: "I could not match a fragrance in this edit yet.",
        options: [backOption()],
      },
    ]);
  }

  return withMessages(conversation, "buy-size", { productId: chosen.id, category: chosen.category, occasion }, [
    userLine(label ?? (productId === "surprise" ? "Surprise me" : chosen.name)),
    {
      role: "bot",
      text: `For ${occasion.toLowerCase()}, I would start with ${chosen.name} by ${chosen.brand}.\n${chosen.description}\n${priceLine(chosen)}`,
      links: [{ href: `/product/${chosen.slug}`, label: "View Product" }],
      options: [
        ...DECANT_SIZES.map((size) => ({
          id: `rec-${chosen.id}-${size}`,
          label: `Add ${size} · ${formatPkr(chosen.sizes[size])}`,
          action: { type: "add-cart" as const, productId: chosen.id, size },
        })),
        backOption(),
      ],
    },
  ]);
}

export function showCart(conversation: Conversation, items: CartItem[], label = "Help with My Cart") {
  const { lines, subtotal } = resolveCart(items);
  const totals = orderTotals(subtotal);
  const body =
    lines.length === 0
      ? "Your cart is empty. Choose a fragrance and a decant size whenever you are ready."
      : [
          "Here is what is in your cart.",
          "",
          ...lines.map(
            (line) =>
              `${line.product.name} — ${line.product.brand}\n${line.size} × ${line.quantity} · ${formatPkr(line.lineTotal)}`,
          ),
          "",
          `Subtotal: ${formatPkr(totals.subtotal)}`,
          `Delivery: ${formatPkr(totals.delivery)}`,
          `Grand total: ${formatPkr(totals.total)}`,
        ].join("\n");

  return withMessages(conversation, "idle", {}, [
    userLine(label),
    {
      role: "bot",
      text: body,
      links: lines.length === 0 ? [{ href: "/shop", label: "Shop the collection" }] : [{ href: "/cart", label: "Open cart" }],
      options: [backOption()],
    },
  ]);
}

export function showPayment(conversation: Conversation, label = "Order and Payment Information") {
  return withMessages(conversation, "idle", {}, [
    userLine(label),
    {
      role: "bot",
      text: `Checkout works like this:

You enter your delivery details.
You receive the bank transfer instructions.
You transfer the payment yourself.
You send the payment screenshot to RAHZAR on WhatsApp.
RAHZAR verifies the payment manually.
The order is shipped after that verification.

This chat does not confirm an order or a payment.`,
      links: [{ href: "/checkout", label: "Go to checkout" }],
      options: [backOption()],
    },
  ]);
}

export function showDelivery(conversation: Conversation, label = "Delivery") {
  return withMessages(conversation, "idle", {}, [
    userLine(label),
    {
      role: "bot",
      text: `Delivery is ${formatPkr(getDeliveryCharge())} per order (added once on top of perfume). Orders of ${formatPkr(getFreeDeliveryMinSubtotal())} and above ship free.`,
      options: [backOption()],
    },
  ]);
}

export function askNote(
  conversation: Conversation,
  kind: "complaint" | "feedback",
  label = kind === "complaint" ? "Complaints" : "Feedback",
) {
  const prompt =
    kind === "complaint"
      ? "I am sorry this has not felt right. Please describe the complaint in a message."
      : "I would like to hear it. Please write your feedback in a message.";
  return withMessages(conversation, kind, {}, [
    userLine(label),
    { role: "bot", text: prompt, options: [backOption()] },
  ]);
}

export function saveNote(conversation: Conversation, kind: "complaint" | "feedback", text: string) {
  const clean = text.trim();
  if (clean.length < 4) {
    return withMessages(conversation, kind, {}, [
      userLine(clean || "…"),
      {
        role: "bot",
        text: "Please add a little more detail so the note is useful.",
        options: [backOption()],
      },
    ]);
  }

  return withMessages(
    conversation,
    "idle",
    { notes: [...conversation.notes, { kind, text: clean }] },
    [
      userLine(clean),
      {
        role: "bot",
        text: `I have kept this ${kind} in this chat only. It has not been submitted to RAHZAR, because there is no backend yet. For direct assistance, contact the team.`,
        links: [{ href: "/contact", label: "Contact page" }],
        options: [
          { id: "contact-now", label: "Contact Our Team", action: { type: "contact" } },
          backOption(),
        ],
      },
    ],
  );
}

export function showContact(conversation: Conversation, label = "Contact Our Team") {
  const number = siteConfig.whatsappNumber.trim();
  const href = whatsappHref("Hello RAHZAR, I would like to speak with the team.");
  const lines = [
    "You can reach the house from the contact page.",
    number
      ? `WhatsApp: ${number}`
      : "The business WhatsApp number is not set yet. Add it in config/business.json.",
  ];
  const links: ChatLink[] = [{ href: "/contact", label: "Contact page" }];
  if (href) links.unshift({ href, label: "Open WhatsApp" });

  return withMessages(conversation, "idle", {}, [
    userLine(label),
    { role: "bot", text: lines.join("\n\n"), links, options: [backOption()] },
  ]);
}

export function showUnknown(conversation: Conversation, label?: string) {
  return withMessages(conversation, "welcome", {}, [
    ...(label ? [userLine(label)] : []),
    {
      role: "bot",
      text: "I can help you buy a perfume, look at recommendations, review your cart, or explain payment and delivery.",
      options: menuOptions(),
    },
  ]);
}

export function showMenu(conversation: Conversation, userText?: string) {
  const messages: Omit<ChatMessage, "id">[] = [];
  if (userText) messages.push(userLine(userText));
  messages.push({ role: "bot", text: WELCOME_TEXT, options: menuOptions() });
  return withMessages(conversation, "welcome", { category: undefined, occasion: undefined, productId: undefined }, messages);
}

function categoryLabel(category: Category) {
  if (category === "Men") return "Men's Fragrances";
  if (category === "Women") return "Women's Fragrances";
  return "Unisex Fragrances";
}

export function findProduct(productId: string) {
  return getProductFromCatalog(productId);
}
