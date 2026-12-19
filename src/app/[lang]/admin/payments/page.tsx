import { Suspense } from "react";
import type { Metadata } from "next";
import { CreditCard } from "lucide-react";
import { PaymentsTable } from "@/components/admin/payments-table";
import { type AdminSearchParams, AdminPageHeader, AdminSkeleton, DataTable, ListToolbar, readFilter } from "@/components/admin/ui";
import { TestModeNote } from "@/components/payments/test-mode-note";
import { formatRwf } from "@/lib/format";
import { paymentMode } from "@/lib/payments";
import { listPayments } from "@/lib/queries/admin";
import { PAYMENT_LABEL } from "@/lib/status";
import { getT } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Payments") };
}

const filters = Object.entries(PAYMENT_LABEL).map(([value, label]) => ({ value, label }));

export default function AdminPaymentsPage({ searchParams }: { searchParams: AdminSearchParams }) {
  return (
    <Suspense fallback={<AdminSkeleton />}>
      <Content searchParams={searchParams} />
    </Suspense>
  );
}

async function Content({ searchParams }: { searchParams: AdminSearchParams }) {
  const t = await getT();
  const filter = await readFilter(searchParams);
  const mode = paymentMode();
  const { rows, counts, sums } = await listPayments(filter);

  return (
    <>
      <AdminPageHeader
        title={t("Payments")}
        description={t("KoFi holds {} and has paid out {}.", formatRwf(sums.HELD ?? 0), formatRwf(sums.RELEASED ?? 0))}
      />
      <TestModeNote className="mt-5" />
      <ListToolbar path="/admin/payments" filters={filters} counts={counts} {...filter} placeholder={t("Search payments")} />
      <DataTable icon={CreditCard} empty={rows.length === 0} filtered={Boolean(filter.q || filter.status)} emptyTitle={t("No payments yet")} emptyText={t("Payments appear here as soon as a customer gives their number.")} head={[t("For"), t("Customer"), t("Amount"), t("Method"), t("Status"), t("Next step")]}>
        <PaymentsTable payments={rows} canSend={mode === "test"} />
      </DataTable>
      <p className="mt-5 max-w-2xl text-sm text-fg/65">
        {mode === "test"
          ? t("Payments and payouts happen by themselves, with practice money. You press the button for refunds. If you moved money yourself, record it by hand.")
          : t("Money moves by hand until MoMo and Airtel Money are connected. First move the money on the phone, then record it here.")}
      </p>
    </>
  );
}
