import type { Metadata } from "next";
import { MaterialsShop } from "@/components/materials-shop";
import { Page, PageHeader } from "@/components/ui/layout";
import { TestModeNote } from "@/components/payments/test-mode-note";
import { paymentMode } from "@/lib/payments";
import { getCatalog } from "@/lib/queries/catalog";

export const metadata: Metadata = {
  title: "Materials",
  description: "Buy paint, pipes, cables and tiles from checked shops in Kigali, delivered to your home.",
};

export default async function MaterialsPage() {
  const shops = await getCatalog();
  return (
    <Page>
      <PageHeader eyebrow="Materials" title="Everything for the job, delivered">
        <p>Order from checked hardware shops in Kigali. The price you see is the price you pay.</p>
      </PageHeader>
      <MaterialsShop shops={shops} asksPhone={paymentMode() === "test"} />
      <TestModeNote className="mt-10" />
    </Page>
  );
}
