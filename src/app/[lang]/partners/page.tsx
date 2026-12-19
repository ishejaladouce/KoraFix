import type { Metadata } from "next";
import { Store, Truck, Wallet } from "lucide-react";
import { PartnerForm } from "@/components/partner-form";
import { ReasonList } from "@/components/ui/aside";
import { Page, PageHeader } from "@/components/ui/layout";
import { getT } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return {
    title: t("Partner shops"),
    description: t("Sell your building materials to homes across Kigali with KoFi."),
  };
}

export default async function PartnersPage() {
  const t = await getT();
  return (
    <Page className="grid items-start gap-10 lg:grid-cols-[1fr_35rem] lg:gap-16">
      <div className="lg:sticky lg:top-24">
        <PageHeader eyebrow={t("For hardware shops")} title={t("Sell to homes across Kigali")}>
          {t("Apply in 2 minutes. We check your shop, then you add your products.")}
        </PageHeader>
        <div className="mt-9">
          <ReasonList
            reasons={[
              {
                icon: Store,
                title: t("New customers"),
                text: t("Homeowners with a repair find your products and order online."),
              },
              {
                icon: Truck,
                title: t("You set the delivery"),
                text: t("Choose your areas, your fee and your delivery time."),
              },
              {
                icon: Wallet,
                title: t("Safe payment"),
                text: t("KoFi holds the customer's money and releases it when the order arrives."),
              },
            ]}
          />
        </div>
      </div>
      <PartnerForm />
    </Page>
  );
}
