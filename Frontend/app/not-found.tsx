import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[70vh] w-full max-w-3xl flex-col items-start justify-center px-4 pt-24 sm:px-5 sm:pt-28 md:px-8">
      <p className="eyebrow">404</p>
      <h1 className="mt-4 font-serif text-[clamp(2.25rem,8vw,3rem)] text-ivory">This page is not in the house.</h1>
      <Link href="/" className="btn-gold mt-8">
        Return home
      </Link>
    </div>
  );
}
