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
    <header className="page-hero-band">
      <div className="relative mx-auto w-full max-w-6xl px-4 pt-24 pb-10 sm:px-5 sm:pt-28 sm:pb-12 md:px-8 md:pt-32">
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="title-serif mt-5 max-w-3xl text-[clamp(2.5rem,10vw,3.75rem)] leading-none md:text-6xl">
          {title}
        </h1>
        <div className="gold-rule mt-6 max-w-xs" />
        {text ? <p className="section-intro mt-6">{text}</p> : null}
      </div>
    </header>
  );
}
