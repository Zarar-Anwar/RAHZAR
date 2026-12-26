/** Decant sizes offered on the shop (ml). */
export const DECANT_ML = [5, 10, 15, 100];

export const DECANT_SIZE_LABELS = DECANT_ML.map((ml) => `${ml}ml`);

export function priceKey(ml) {
  return `price_${ml}`;
}

export function stockKey(ml) {
  return `stock_${ml}`;
}

export function listingKey(ml) {
  return `listing_${ml}`;
}