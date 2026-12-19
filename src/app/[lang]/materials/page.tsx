import type { Metadata } from "next";
import { MaterialsShop } from "@/components/materials-shop";
import { Page, PageHeader } from "@/components/ui/layout";
import { TestModeNote } from "@/components/payments/test-mode-note";
import { paymentMode } from "@/lib/payments";
import { getCatalog } from "@/lib/queries/catalog";
import { getT } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return {
    title: t("Materials"),
    description: t("Buy paint, pipes, cables and tiles from checked shops in Kigali, delivered to your home."),
  };
}

export default async function MaterialsPage() {
  const t = await getT();
  const shops = await getCatalog();
  return (
    <Page>
      <PageHeader eyebrow={t("Materials")} title={t("Everything for the job, delivered")}>
        <p>{t("Order from checked hardware shops in Kigali. The price you see is the price you pay.")}</p>
      </PageHeader>
      <MaterialsShop shops={shops} asksPhone={paymentMode() === "test"} />
      <TestModeNote className="mt-10" />
    </Page>
  );
}
