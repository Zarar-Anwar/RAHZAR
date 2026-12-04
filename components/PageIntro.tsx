export function PageIntro({
  eyebrow,
  title,
  text,
}: {
  eyebrow: string;
  title: string;
  text?: string;
}) {
  return (
    <header className="border-b border-gold/15 bg-matte">
      <div className="mx-auto w-full max-w-6xl px-4 pt-24 pb-10 sm:px-5 sm:pt-28 sm:pb-12 md:px-8 md:pt-32">
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="mt-4 max-w-3xl font-serif text-[clamp(2.5rem,10vw,3.75rem)] leading-none text-ivory md:text-6xl">
          {title}
        </h1>
        {text ? <p className="mt-5 max-w-2xl text-base leading-7 text-ivory/70">{text}</p> : null}
      </div>
    </header>
  );
}
