import { Suspense } from "react";
import type { Metadata } from "next";
import { ServicesManager } from "@/components/admin/services-manager";
import { type AdminSearchParams, AdminPageHeader, AdminSkeleton, ListToolbar, readFilter } from "@/components/admin/ui";
import { listServices } from "@/lib/queries/admin";
import { getT } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Services") };
}

const filters = [
  { value: "ACTIVE", label: "Visible" },
  { value: "HIDDEN", label: "Hidden" },
];

export default function AdminServicesPage({ searchParams }: { searchParams: AdminSearchParams }) {
  return (
    <Suspense fallback={<AdminSkeleton />}>
      <Content searchParams={searchParams} />
    </Suspense>
  );
}

async function Content({ searchParams }: { searchParams: AdminSearchParams }) {
  const t = await getT();
  const filter = await readFilter(searchParams);
  const { rows, counts } = await listServices(filter);

  return (
    <>
      <AdminPageHeader
        title={t("Services")}
        description={t("The fixed-price repairs that customers can book. Hide one to take it off the website.")}
      />
      <ListToolbar path="/admin/services" filters={filters} counts={counts} {...filter} placeholder={t("Search services")} />
      <ServicesManager services={rows} filtered={Boolean(filter.q || filter.status)} />
    </>
  );
}
