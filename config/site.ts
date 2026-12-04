/**
 * House settings. Replace the empty contact fields and bank placeholders
 * before taking orders. Do not commit real secrets beyond public payment details.
 */
export const siteConfig = {
  name: "RAHZAR",
  copyrightYear: 2026,
  /** Set to a public path such as "/logo/rahazar.svg" when the logo file is ready. */
  logo: "",
  description:
    "RAHZAR is where fragrance meets elegance. Carefully selected original fragrances, presented in premium decant sizes.",
  deliveryCharge: 400,
  /**
   * Digits only, with country code, without a plus sign.
   * Example shape: 923001234567
   */
  whatsappNumber: "",
  bank: {
    name: "[BANK NAME]",
    accountTitle: "[ACCOUNT TITLE]",
    accountNumber: "[ACCOUNT NUMBER]",
    iban: "[IBAN]",
  },
  social: {
    instagram: "",
    facebook: "",
    tiktok: "",
  },
  brands: ["Lattafa", "Afnan", "Rasasi", "Ahmed Al Maghribi"],
  categories: ["Men", "Women", "Unisex"] as const,
};

export type Category = (typeof siteConfig.categories)[number];
