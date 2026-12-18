import { Suspense } from "react";
import type { Metadata } from "next";
import { CreditCard } from "lucide-react";
import { PaymentsTable } from "@/components/admin/payments-table";
import { type AdminSearchParams, AdminPageHeader, AdminSkeleton, DataTable, ListToolbar, readFilter } from "@/components/admin/ui";
import { formatRwf } from "@/lib/format";
import { listPayments } from "@/lib/queries/admin";
import { PAYMENT_LABEL } from "@/lib/status";

export const metadata: Metadata = { title: "Payments" };

const filters = Object.entries(PAYMENT_LABEL).map(([value, label]) => ({ value, label }));

export default function AdminPaymentsPage({ searchParams }: { searchParams: AdminSearchParams }) {
  return (
    <Suspense fallback={<AdminSkeleton />}>
      <Content searchParams={searchParams} />
    </Suspense>
  );
}

async function Content({ searchParams }: { searchParams: AdminSearchParams }) {
  const filter = await readFilter(searchParams);
  const { rows, counts, sums } = await listPayments(filter);

  return (
    <>
      <AdminPageHeader
        title="Payments"
        description={`KoFi holds ${formatRwf(sums.HELD ?? 0)} and has paid out ${formatRwf(sums.RELEASED ?? 0)}.`}
      />
      <ListToolbar path="/admin/payments" filters={filters} counts={counts} {...filter} placeholder="Search payments" />
      <DataTable icon={CreditCard} empty={rows.length === 0} head={["For", "Customer", "Amount", "Method", "Status", "Next step"]}>
        <PaymentsTable payments={rows} />
      </DataTable>
      <p className="mt-5 max-w-2xl text-sm text-ink/65">
        Money moves by hand until MoMo and Airtel Money are connected. First move the money on the
        phone, then record it here.
      </p>
    </>
  );
}
