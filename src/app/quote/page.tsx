import type { Metadata } from "next";
import { QuoteForm } from "@/components/quote-form";

export const metadata: Metadata = {
  title: "Get a quote — KoFi",
  description: "Describe your job and get offers from verified fundis in Kigali.",
};

export default function QuotePage() {
  return (
    <main className="mx-auto max-w-7xl px-5 py-14 sm:px-8 md:py-20">
      <p className="text-xs font-medium uppercase tracking-[0.2em] text-taupe">
        Bigger jobs
      </p>
      <h1 className="mt-4 text-5xl leading-[1.05]">Get offers from fundis</h1>
      <p className="mt-4 max-w-md text-ink/60">
        Tell us what you need. Compare offers and choose.
      </p>

      <QuoteForm />
    </main>
  );
}