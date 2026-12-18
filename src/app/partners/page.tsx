import type { Metadata } from "next";
import { Store, Truck, Wallet } from "lucide-react";
import { PartnerForm } from "@/components/partner-form";
import { ReasonList } from "@/components/ui/aside";
import { Page, PageHeader } from "@/components/ui/layout";

export const metadata: Metadata = {
  title: "Partner shops",
  description: "Sell your building materials to homes across Kigali with KoFi.",
};

export default function PartnersPage() {
  return (
    <Page className="grid items-start gap-10 lg:grid-cols-[1fr_35rem] lg:gap-16">
      <div className="lg:sticky lg:top-24">
        <PageHeader eyebrow="For hardware shops" title="Sell to homes across Kigali">
          Apply in 2 minutes. We check your shop, then you add your products.
        </PageHeader>
        <div className="mt-9">
          <ReasonList
            reasons={[
              {
                icon: Store,
                title: "New customers",
                text: "Homeowners with a repair find your products and order online.",
              },
              {
                icon: Truck,
                title: "You set the delivery",
                text: "Choose your areas, your fee and your delivery time.",
              },
              {
                icon: Wallet,
                title: "Safe payment",
                text: "KoFi holds the customer's money and releases it when the order arrives.",
              },
            ]}
          />
        </div>
      </div>
      <PartnerForm />
    </Page>
  );
}
