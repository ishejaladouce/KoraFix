import type { Metadata } from "next";
import { FundiList } from "@/components/fundi-list";
import { Page, PageHeader } from "@/components/ui/layout";
import { getFundis } from "@/lib/queries/reviews";

export const metadata: Metadata = {
  title: "Our fundis",
  description: "Meet the verified fundis of KoFi in Kigali. See their skills, areas and real customer reviews.",
};

export default async function FundisPage() {
  const fundis = await getFundis();
  return (
    <Page>
      <PageHeader eyebrow="Our fundis" title="Meet the hands behind the work">
        We check every fundi&apos;s ID and skills. Open a profile to read real reviews, or write your own.
      </PageHeader>
      <FundiList fundis={fundis} />
    </Page>
  );
}
