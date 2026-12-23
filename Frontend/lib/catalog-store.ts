import { siteConfig } from "@/config/site";
import { staticProducts } from "@/data/products";
import type { DecantSize, Product } from "@/lib/types";

export type CatalogPatch = {
  id: string;
  sizes: Record<DecantSize, number>;
};

let liveProducts: Product[] | null = null;
let liveDeliveryCharge: number | null = null;
let liveFreeDeliveryMinSubtotal: number | null = null;
const listeners = new Set<() => void>();

export function getDeliveryCharge() {
  return liveDeliveryCharge ?? siteConfig.deliveryCharge;
}

export function getFreeDeliveryMinSubtotal() {
  return liveFreeDeliveryMinSubtotal ?? siteConfig.freeDeliveryMinSubtotal;
}

function notify() {
  for (const listener of listeners) {
    listener();
  }
}

export function subscribeCatalog(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function applyCatalogFromApi(
  patches: CatalogPatch[],
  deliveryCharge?: number,
  freeDeliveryMinSubtotal?: number,
) {
  if (typeof deliveryCharge === "number" && Number.isFinite(deliveryCharge) && deliveryCharge >= 0) {
    liveDeliveryCharge = Math.round(deliveryCharge);
  }
  if (
    typeof freeDeliveryMinSubtotal === "number" &&
    Number.isFinite(freeDeliveryMinSubtotal) &&
    freeDeliveryMinSubtotal >= 0
  ) {
    liveFreeDeliveryMinSubtotal = Math.round(freeDeliveryMinSubtotal);
  }
  const byId = new Map(patches.map((patch) => [patch.id, patch]));
  liveProducts = staticProducts
    .filter((product) => byId.has(product.id))
    .map((product) => {
      const patch = byId.get(product.id)!;
      return {
        ...product,
        sizes: { ...patch.sizes },
      };
    });
  notify();
}

export function getCatalogProducts(): Product[] {
  return liveProducts ?? staticProducts;
}

export function getProductFromCatalog(id: string) {
  return getCatalogProducts().find((product) => product.id === id);
}