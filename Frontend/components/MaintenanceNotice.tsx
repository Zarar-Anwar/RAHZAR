"use client";

import { useCatalog } from "@/context/CatalogProvider";
import { getMaintenanceNoticeText, shouldShowMaintenanceBanner } from "@/lib/catalog-store";

export function MaintenanceNotice() {
  const { ready } = useCatalog();

  if (!ready || !shouldShowMaintenanceBanner()) return null;

  const notice = getMaintenanceNoticeText();
  if (!notice) return null;

  return (
    <div className="pointer-events-none fixed inset-x-0 top-16 z-40 px-4 sm:top-20">
      <p className="mx-auto w-full max-w-6xl rounded-sm border border-gold/40 bg-matte/96 px-4 py-3 text-center text-sm leading-6 text-gold-deep shadow-md backdrop-blur-sm">
        {notice}
      </p>
    </div>
  );
}