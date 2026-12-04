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
    <span className={`font-serif text-[1.35rem] tracking-[0.42em] text-gold ${className}`}>
      RAHZAR
    </span>
  );
}
