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
      <div className="mx-auto w-full max-w-6xl px-5 pt-28 pb-12 md:px-8 md:pt-32">
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="mt-4 max-w-3xl font-serif text-5xl leading-none text-ivory md:text-6xl">
          {title}
        </h1>
        {text ? <p className="mt-5 max-w-2xl text-base leading-7 text-ivory/70">{text}</p> : null}
      </div>
    </header>
  );
}
