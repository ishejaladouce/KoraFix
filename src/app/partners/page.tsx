import type { Metadata } from "next";
import { Store, Truck, Wallet } from "lucide-react";
import { PartnerForm } from "@/components/partner-form";

export const metadata: Metadata = {
  title: "Partner shops",
  description: "Sell building materials to KoFi customers in Kigali.",
};

const benefits = [
  { icon: Store, title: "New customers", text: "Homeowners and fundis order from your shop." },
  { icon: Truck, title: "You set delivery", text: "Choose your areas, fee and delivery time." },
  { icon: Wallet, title: "Safe payment", text: "Customers pay first. You get paid on delivery." },
];

export default function PartnersPage() {
  return (
    <main className="mx-auto grid max-w-6xl gap-10 px-6 pt-12 pb-24 md:pt-16 lg:grid-cols-[1fr_560px] lg:gap-16">
      <div>
        <p className="text-xs font-medium tracking-[0.18em] text-taupe uppercase">
          For hardware shops
        </p>
        <h1 className="mt-2 text-4xl md:text-5xl">Sell your materials on KoFi</h1>
        <p className="mt-4 max-w-md text-lg leading-relaxed text-ink/70">
          Apply in 2 minutes. We visit your shop, then your products go online.
        </p>
        <ul className="mt-8 grid max-w-md gap-6">
          {benefits.map(({ icon: Icon, title, text }) => (
            <li key={title} className="flex gap-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-beige">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <span>
                <span className="block font-medium">{title}</span>
                <span className="block text-ink/70">{text}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
      <PartnerForm />
    </main>
  );
}