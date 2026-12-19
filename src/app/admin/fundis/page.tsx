import { Suspense } from "react";
import type { Metadata } from "next";
import { HardHat } from "lucide-react";
import { FundisTable } from "@/components/admin/fundis-table";
import { type AdminSearchParams, AdminPageHeader, AdminSkeleton, DataTable, ListToolbar, readFilter } from "@/components/admin/ui";
import { listFundis } from "@/lib/queries/admin";
import { APPLICATION_LABEL } from "@/lib/status";

export const metadata: Metadata = { title: "Fundis" };

const filters = Object.entries(APPLICATION_LABEL).map(([value, label]) => ({ value, label }));

export default function AdminFundisPage({ searchParams }: { searchParams: AdminSearchParams }) {
  return (
    <Suspense fallback={<AdminSkeleton />}>
      <Content searchParams={searchParams} />
    </Suspense>
  );
}

async function Content({ searchParams }: { searchParams: AdminSearchParams }) {
  const filter = await readFilter(searchParams);
  const { rows, counts } = await listFundis(filter);

  return (
    <>
      <AdminPageHeader title="Fundis" description="Check the ID and skills first. Approving opens their fundi portal." />
      <ListToolbar path="/admin/fundis" filters={filters} counts={counts} {...filter} placeholder="Search fundis" />
      <DataTable icon={HardHat} empty={rows.length === 0} filtered={Boolean(filter.q || filter.status)} emptyTitle="No fundis yet" emptyText="Share the “Join as a fundi” page. New applications appear here for you to check." head={["Fundi", "Skills", "Areas", "Experience", "Rating", "Status"]}>
        <FundisTable fundis={rows} />
      </DataTable>
    </>
  );
}
