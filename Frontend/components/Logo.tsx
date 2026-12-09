import { siteConfig } from "@/config/site";

export function Logo({ className = "" }: { className?: string }) {
  if (siteConfig.logo) {
    return (
      <img
        src={siteConfig.logo}
        alt="RAHZAR"
        className={`h-8 w-auto ${className}`}
      />
    );
  }

  return (
    <span
      className={`font-serif text-[1.15rem] tracking-[0.22em] text-gold min-[380px]:text-[1.35rem] min-[380px]:tracking-[0.32em] md:tracking-[0.42em] ${className}`}
    >
      RAHZAR
    </span>
  );
}
