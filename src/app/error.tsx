"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // TODO (backend): send this to an error tracking service
    console.error(error);
  }, [error]);

  return (
    <main className="mx-auto flex max-w-xl flex-col items-start px-5 py-24 sm:px-8">
      <p className="text-xs font-medium uppercase tracking-[0.2em] text-taupe">Something went wrong</p>
      <h1 className="mt-4 text-5xl leading-[1.05]">Sorry, this page had a problem</h1>
      <p className="mt-4 text-ink/60">
        Please try again. If it keeps happening, call us and we will help.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={reset}
          className="rounded-full bg-ink px-6 py-3 text-sm text-cream transition-colors hover:bg-ink/85"
        >
          Try again
        </button>
        <Link
          href="/"
          className="rounded-full border border-ink/20 px-6 py-3 text-sm transition-colors hover:border-ink"
        >
          Back to home
        </Link>
      </div>
    </main>
  );
}