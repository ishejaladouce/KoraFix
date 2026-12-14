import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex max-w-xl flex-col items-start px-5 py-24 sm:px-8">
      <p className="text-xs font-medium uppercase tracking-[0.2em] text-taupe">Error 404</p>
      <h1 className="mt-4 text-5xl leading-[1.05]">This page does not exist</h1>
      <p className="mt-4 text-ink/60">
        The link may be broken, or the page may have moved.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link
          href="/"
          className="rounded-full bg-ink px-6 py-3 text-sm text-cream transition-colors hover:bg-ink/85"
        >
          Back to home
        </Link>
        <Link
          href="/services"
          className="rounded-full border border-ink/20 px-6 py-3 text-sm transition-colors hover:border-ink"
        >
          See services
        </Link>
      </div>
    </main>
  );
}