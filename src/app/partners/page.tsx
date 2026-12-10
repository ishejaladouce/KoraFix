import type { Metadata } from "next";
import { PartnerForm } from "@/components/partner-form";

export const metadata: Metadata = {
  title: "Partner shops — KoFi",
  description: "Sell materials to customers across Kigali, with sure payment after delivery.",
};

const reasons = [
  { title: "New customers", text: "Homes across Kigali order from you through KoFi." },
  { title: "Sure payment", text: "Customers pay first. We pay you by MoMo after delivery." },
  { title: "Simple", text: "Get orders by WhatsApp or the shop portal. No new tools needed." },
];

export default function PartnersPage() {
  return (
    <main className="mx-auto grid max-w-6xl gap-12 px-5 py-14 sm:px-8 md:grid-cols-2 md:py-20">
      <div>
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-taupe">For shops</p>
        <h1 className="mt-4 text-5xl leading-[1.05]">Sell more with KoFi</h1>
        <p className="mt-4 max-w-md text-ink/60">
          Become a partner shop and supply materials for jobs near you.
        </p>

        <div className="mt-10 max-w-md space-y-6">
          {reasons.map((reason) => (
            <div key={reason.title} className="border-t border-ink/10 pt-5">
              <h2 className="text-2xl">{reason.title}</h2>
              <p className="mt-1 text-sm text-ink/60">{reason.text}</p>
            </div>
          ))}
        </div>
      </div>

      <PartnerForm />
    </main>
  );
}