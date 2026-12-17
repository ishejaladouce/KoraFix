import type { Metadata } from "next";
import { QuoteForm } from "@/components/quote-form";

export const metadata: Metadata = {
  title: "Get a quote",
  description: "Describe the job and verified fundis in Kigali will send you prices.",
};

const steps = [
  "Describe the job and where you are.",
  "Verified fundis near you send their prices.",
  "Compare and choose. Pay only after the job is done.",
];

export default function QuotePage() {
  return (
    <main className="mx-auto grid max-w-6xl gap-10 px-6 pt-12 pb-24 md:pt-16 lg:grid-cols-[1fr_520px] lg:gap-16">
      <div>
        <p className="text-xs font-medium tracking-[0.18em] text-taupe uppercase">
          Get a quote
        </p>
        <h1 className="mt-2 text-4xl md:text-5xl">Bigger job? Get prices first.</h1>
        <p className="mt-4 max-w-md text-lg leading-relaxed text-ink/70">
          For work without a fixed price, like painting a house or new pipes.
        </p>
        <ol className="mt-8 grid max-w-md gap-5">
          {steps.map((step, index) => (
            <li key={step} className="flex gap-4">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-beige text-sm font-medium">
                {index + 1}
              </span>
              <span className="pt-1 text-ink/80">{step}</span>
            </li>
          ))}
        </ol>
      </div>
      <QuoteForm />
    </main>
  );
}