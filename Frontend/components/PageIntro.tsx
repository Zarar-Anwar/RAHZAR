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
      <div className="relative mx-auto w-full max-w-6xl px-4 pt-24 pb-8 sm:px-5 sm:pt-28 sm:pb-10 md:px-8">
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="title-serif mt-4 max-w-3xl text-[clamp(2.2rem,8vw,3.4rem)] leading-none md:text-5xl">
          {title}
        </h1>
        <div className="gold-rule mt-5 max-w-xs" />
        {text ? <p className="section-intro mt-5">{text}</p> : null}
      </div>
    </header>
  );
}
