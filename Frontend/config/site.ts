import business from "@/config/business.json";

/**
 * House settings. Bank account and contact links live in config/business.json.
 */
export const siteConfig = {
  name: "RAHZAR Perfumes",
  copyrightYear: 2026,
  /** Set to a public path such as "/logo/rahazar.svg" when the logo file is ready. */
  logo: "",
  description:
    "RAHZAR Perfumes sells original perfume decants in Pakistan, including Lattafa, Afnan, Rasasi, and Ahmed Al Maghribi fragrances.",
  deliveryCharge:
    typeof business.deliveryCharge === "number" && business.deliveryCharge >= 0
      ? Math.round(business.deliveryCharge)
      : 300,
  freeDeliveryMinSubtotal:
    typeof business.freeDeliveryMinSubtotal === "number" && business.freeDeliveryMinSubtotal >= 0
      ? Math.round(business.freeDeliveryMinSubtotal)
      : 5000,
  freeDeliveryReturningCustomers: business.freeDeliveryReturningCustomers === true,
  useOriginalProductImages: business.useOriginalProductImages === true,
  orderApiUrl: business.orderApiUrl,
  acceptingOrders: business.acceptingOrders === true,
  showMaintenanceBanner: business.showMaintenanceBanner !== false,
  maintenanceNotice: String(business.maintenanceNotice ?? ""),
  /** Digits only, with country code, without a plus sign. Example: 923001234567 */
  whatsappNumber: business.whatsappNumber,
  bank: business.bank,
  social: {
    instagram: business.instagram,
    facebook: business.facebook,
    tiktok: business.tiktok,
  },
  brands: ["Lattafa", "Afnan", "Rasasi", "Ahmed Al Maghribi"],
  categories: ["Men", "Women", "Unisex"] as const,
};

export type Category = (typeof siteConfig.categories)[number];
