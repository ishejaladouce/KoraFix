import type { Metadata } from "next";
import { FundiList } from "@/components/fundi-list";
import { Page, PageHeader } from "@/components/ui/layout";
import { getFundis } from "@/lib/queries/reviews";
import { getT } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return {
    title: t("Our fundis"),
    description: t("Meet the verified fundis of KoFi in Kigali. See their skills, areas and real customer reviews."),
  };
}

export default async function FundisPage() {
  const t = await getT();
  const fundis = await getFundis();
  return (
    <Page>
      <PageHeader eyebrow={t("Our fundis")} title={t("Meet the hands behind the work")}>
        {t("We check every fundi's ID and skills. Open a profile to read real reviews, or write your own.")}
      </PageHeader>
      <FundiList fundis={fundis} />
    </Page>
  );
}
