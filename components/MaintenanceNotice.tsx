import { siteConfig } from "@/config/site";

export function MaintenanceNotice() {
  const notice = siteConfig.maintenanceNotice.trim();
  if (!notice) return null;

  return (
    <div className="pointer-events-none fixed inset-x-0 top-16 z-40 px-4 sm:top-20">
      <p className="mx-auto w-full max-w-6xl border border-[#ff5a5a]/70 bg-[#ff5a5a]/15 px-4 py-3 text-center text-sm leading-6 text-[#ff5a5a]">
        {notice}
      </p>
    </div>
  );
}
