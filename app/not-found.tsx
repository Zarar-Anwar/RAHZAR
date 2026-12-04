import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[70vh] w-full max-w-3xl flex-col items-start justify-center px-5 pt-28 md:px-8">
      <p className="eyebrow">404</p>
      <h1 className="mt-4 font-serif text-5xl text-ivory">This page is not in the house.</h1>
      <Link href="/" className="btn-gold mt-8">
        Return home
      </Link>
    </div>
  );
}
