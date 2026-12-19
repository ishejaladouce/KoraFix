import { Suspense } from "react";
import type { Metadata } from "next";
import { HardHat } from "lucide-react";
import { FundisTable } from "@/components/admin/fundis-table";
import { type AdminSearchParams, AdminPageHeader, AdminSkeleton, DataTable, ListToolbar, readFilter } from "@/components/admin/ui";
import { listFundis } from "@/lib/queries/admin";
import { APPLICATION_LABEL } from "@/lib/status";
import { getT } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Fundis") };
}

const filters = Object.entries(APPLICATION_LABEL).map(([value, label]) => ({ value, label }));

export default function AdminFundisPage({ searchParams }: { searchParams: AdminSearchParams }) {
  return (
    <Suspense fallback={<AdminSkeleton />}>
      <Content searchParams={searchParams} />
    </Suspense>
  );
}

async function Content({ searchParams }: { searchParams: AdminSearchParams }) {
  const t = await getT();
  const filter = await readFilter(searchParams);
  const { rows, counts } = await listFundis(filter);

  return (
    <>
      <AdminPageHeader title={t("Fundis")} description={t("Check the ID and skills first. Approving opens their fundi portal.")} />
      <ListToolbar path="/admin/fundis" filters={filters} counts={counts} {...filter} placeholder={t("Search fundis")} />
      <DataTable icon={HardHat} empty={rows.length === 0} filtered={Boolean(filter.q || filter.status)} emptyTitle={t("No fundis yet")} emptyText={t("Share the “Join as a fundi” page. New applications appear here for you to check.")} head={[t("Fundi"), t("Skills"), t("Areas"), t("Experience"), t("Rating"), t("Status")]}>
        <FundisTable fundis={rows} />
      </DataTable>
    </>
  );
}
