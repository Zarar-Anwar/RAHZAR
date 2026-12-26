"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { siteConfig } from "@/config/site";
import {
  applyCatalogFromApi,
  getCatalogProducts,
  getUseOriginalProductImages,
  subscribeCatalog,
  type CatalogPatch,
} from "@/lib/catalog-store";
import { resolveProductImage } from "@/lib/product-images";
import type { Product } from "@/lib/types";

type CatalogContextValue = {
  products: Product[];
  ready: boolean;
  refresh: () => void;
};

const CatalogContext = createContext<CatalogContextValue | null>(null);

function catalogUrl() {
  const base = siteConfig.orderApiUrl?.trim() || "";
  if (base) return `${base.replace(/\/$/, "")}/api/catalog`;
  if (typeof window !== "undefined") return `${window.location.origin}/api/catalog`;
  return "/api/catalog";
}

async function loadCatalog() {
  const response = await fetch(catalogUrl(), { cache: "no-store" });
  if (!response.ok) throw new Error("Catalog request failed");
  const body = (await response.json()) as {
    products?: (CatalogPatch & { stock?: Record<string, number> })[];
    deliveryCharge?: number;
    freeDeliveryMinSubtotal?: number;
    shop?: {
      showMaintenanceBanner?: boolean;
      maintenanceNotice?: string;
      acceptingOrders?: boolean;
      freeDeliveryReturningCustomers?: boolean;
      useOriginalProductImages?: boolean;
    };
  };
  applyCatalogFromApi(
    Array.isArray(body.products) ? body.products : [],
    body.deliveryCharge,
    body.freeDeliveryMinSubtotal,
    body.shop,
  );
}

export function CatalogProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [version, setVersion] = useState(0);

  useEffect(() => subscribeCatalog(() => setVersion((value) => value + 1)), []);

  useEffect(() => {
    let cancelled = false;
    async function run() {
      try {
        await loadCatalog();
      } catch {
        // Keep build-time prices if the API is offline during development.
      } finally {
        if (!cancelled) setReady(true);
      }
    }
    run();
    return () => {
      cancelled = true;
    };
  }, []);

  const value = useMemo<CatalogContextValue>(
    () => ({
      products: getCatalogProducts(),
      ready,
      refresh: () => {
        loadCatalog()
          .catch(() => undefined)
          .finally(() => setVersion((v) => v + 1));
      },
    }),
    [ready, version],
  );

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}

export function useCatalog() {
  const context = useContext(CatalogContext);
  if (!context) {
    throw new Error("useCatalog must be used within CatalogProvider");
  }
  return context;
}

export function useLiveProduct(base: Product): Product {
  const { products } = useCatalog();
  return (
    products.find((product) => product.id === base.id) ?? {
      ...base,
      image: resolveProductImage(base, getUseOriginalProductImages()),
    }
  );
}