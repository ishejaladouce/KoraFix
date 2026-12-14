import type { Metadata } from "next";
import { PaymentsTable } from "@/components/admin/payments-table";
import { AdminPageHeader } from "@/components/admin/ui";
import { payments } from "@/data/sample";

export const metadata: Metadata = { title: "Payments" };

export default function AdminPaymentsPage() {
  const held = payments.filter((payment) => payment.status === "held").length;

  return (
    <>
      <AdminPageHeader
        title="Payments"
        description={`${payments.length} payments · ${held} held until customers confirm.`}
      />
      <PaymentsTable payments={payments} />
    </>
  );
}