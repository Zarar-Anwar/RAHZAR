import { siteConfig } from "@/config/site";
import { staticProducts } from "@/data/products";
import { resolveProductImage } from "@/lib/product-images";
import type { DecantSize, Product } from "@/lib/types";

export type CatalogPatch = {
  id: string;
  sizes: Record<DecantSize, number>;
  stock?: Record<DecantSize, number>;
  stockListed?: Record<DecantSize, number>;
  unitsSold?: number;
};

let liveProducts: Product[] | null = null;
let liveDeliveryCharge: number | null = null;
let liveFreeDeliveryMinSubtotal: number | null = null;
let liveShowMaintenanceBanner: boolean | null = null;
let liveMaintenanceNotice: string | null = null;
const listeners = new Set<() => void>();

export type ShopSettingsPatch = {
  showMaintenanceBanner?: boolean;
  maintenanceNotice?: string;
  acceptingOrders?: boolean;
  freeDeliveryReturningCustomers?: boolean;
  useOriginalProductImages?: boolean;
};

let liveAcceptingOrders: boolean | null = null;
let liveFreeDeliveryReturning: boolean | null = null;
let liveUseOriginalProductImages: boolean | null = null;
let shopSettingsLoadedFromApi = false;

const SHOP_SETTINGS_KEY = "rahzar-shop-settings";

export function getAcceptingOrders() {
  return liveAcceptingOrders ?? siteConfig.acceptingOrders;
}

export function getFreeDeliveryReturningCustomers() {
  return liveFreeDeliveryReturning ?? siteConfig.freeDeliveryReturningCustomers;
}

export function getUseOriginalProductImages() {
  return liveUseOriginalProductImages ?? siteConfig.useOriginalProductImages;
}

function withDisplayImage(product: Product): Product {
  return {
    ...product,
    image: resolveProductImage(product, getUseOriginalProductImages()),
  };
}

export function hasShopSettingsFromApi() {
  return shopSettingsLoadedFromApi;
}

export function shouldShowMaintenanceBanner() {
  if (typeof window !== "undefined" && !shopSettingsLoadedFromApi && liveShowMaintenanceBanner === null) {
    return false;
  }
  const show = liveShowMaintenanceBanner ?? siteConfig.showMaintenanceBanner;
  const text = (liveMaintenanceNotice ?? siteConfig.maintenanceNotice).trim();
  return show && text.length > 0;
}

export function getMaintenanceNoticeText() {
  return (liveMaintenanceNotice ?? siteConfig.maintenanceNotice).trim();
}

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

function persistShopSettings(shop: ShopSettingsPatch) {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.setItem(SHOP_SETTINGS_KEY, JSON.stringify(shop));
  } catch {
    // ignore
  }
}

export function hydrateShopSettingsFromSession() {
  if (typeof window === "undefined") return;
  try {
    const raw = sessionStorage.getItem(SHOP_SETTINGS_KEY);
    if (!raw) return;
    applyShopSettings(JSON.parse(raw) as ShopSettingsPatch, { fromSession: true });
  } catch {
    // ignore
  }
}

function applyShopSettings(shop?: ShopSettingsPatch, { fromSession = false } = {}) {
  if (!shop) return;
  if (typeof shop.showMaintenanceBanner === "boolean") {
    liveShowMaintenanceBanner = shop.showMaintenanceBanner;
  }
  if (typeof shop.maintenanceNotice === "string") {
    liveMaintenanceNotice = shop.maintenanceNotice;
  }
  if (typeof shop.acceptingOrders === "boolean") {
    liveAcceptingOrders = shop.acceptingOrders;
  }
  if (typeof shop.freeDeliveryReturningCustomers === "boolean") {
    liveFreeDeliveryReturning = shop.freeDeliveryReturningCustomers;
  }
  if (typeof shop.useOriginalProductImages === "boolean") {
    liveUseOriginalProductImages = shop.useOriginalProductImages;
  }
  if (!fromSession) {
    shopSettingsLoadedFromApi = true;
    persistShopSettings({
      showMaintenanceBanner: liveShowMaintenanceBanner ?? siteConfig.showMaintenanceBanner,
      maintenanceNotice: liveMaintenanceNotice ?? siteConfig.maintenanceNotice,
      acceptingOrders: liveAcceptingOrders ?? siteConfig.acceptingOrders,
      freeDeliveryReturningCustomers:
        liveFreeDeliveryReturning ?? siteConfig.freeDeliveryReturningCustomers,
      useOriginalProductImages:
        liveUseOriginalProductImages ?? siteConfig.useOriginalProductImages,
    });
  }
}

if (typeof window !== "undefined") {
  hydrateShopSettingsFromSession();
}

export function applyCatalogFromApi(
  patches: CatalogPatch[],
  deliveryCharge?: number,
  freeDeliveryMinSubtotal?: number,
  shop?: ShopSettingsPatch,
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
  if (shop) applyShopSettings(shop);
  if (patches.length === 0) {
    notify();
    return;
  }
  const byId = new Map(patches.map((patch) => [patch.id, patch]));
  liveProducts = staticProducts
    .filter((product) => byId.has(product.id))
    .map((product) => {
      const patch = byId.get(product.id)!;
      return {
        ...product,
        sizes: { ...patch.sizes },
        stock: patch.stock ? { ...patch.stock } : product.stock,
        stockListed: patch.stockListed ? { ...patch.stockListed } : product.stockListed,
        unitsSold:
          typeof patch.unitsSold === "number" && Number.isFinite(patch.unitsSold)
            ? Math.max(0, Math.round(patch.unitsSold))
            : product.unitsSold,
      };
    });
  notify();
}

export function getCatalogProducts(): Product[] {
  const list = liveProducts ?? staticProducts;
  return list.map(withDisplayImage);
}

export function getProductFromCatalog(id: string) {
  const base = (liveProducts ?? staticProducts).find((product) => product.id === id);
  return base ? withDisplayImage(base) : undefined;
}