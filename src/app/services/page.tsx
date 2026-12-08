import type { Metadata } from "next";
import { ServicesList } from "@/components/services-list";

export const metadata: Metadata = {
  title: "Services — KoFi",
  description: "Quick fixes at fixed prices, done by verified fundis in Kigali.",
};

export default function ServicesPage() {
  return (
    <main className="mx-auto max-w-7xl px-5 py-14 sm:px-8 md:py-20">
      <p className="text-xs font-medium uppercase tracking-[0.2em] text-taupe">
        Quick fixes
      </p>
      <h1 className="mt-4 text-5xl leading-[1.05]">Fixed prices. No bargaining.</h1>
      <p className="mt-4 max-w-md text-ink/60">
        Choose a service and a verified fundi comes to you.
      </p>

      <ServicesList />
    </main>
  );
}