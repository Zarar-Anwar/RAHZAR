import { siteConfig } from "@/config/site";

export function Logo({ className = "" }: { className?: string }) {
  if (siteConfig.logo) {
    return (
      <img
        src={siteConfig.logo}
        alt="RAHZAR Perfumes"
        className={`h-8 w-auto drop-shadow-[0_2px_8px_rgba(154,107,40,0.2)] md:h-9 ${className}`}
      />
    );
  }

  return (
    <span className={`inline-flex flex-col leading-none ${className}`}>
      <span className="font-serif text-[1.15rem] tracking-[0.22em] text-gold drop-shadow-[0_1px_0_rgba(232,200,130,0.45)] min-[380px]:text-[1.35rem] min-[380px]:tracking-[0.32em] md:text-[1.45rem] md:tracking-[0.42em]">
        RAHZAR
      </span>
      <span className="mt-1 hidden text-[9px] font-medium uppercase tracking-[0.28em] text-gold/80 sm:block">
        Perfumes
      </span>
    </span>
  );
}