import type { Metadata } from "next";
import { FundisTable } from "@/components/admin/fundis-table";
import { AdminPageHeader } from "@/components/admin/ui";
import { fundis } from "@/data/sample";

export const metadata: Metadata = { title: "Fundis" };

export default function AdminFundisPage() {
  const waiting = fundis.filter((fundi) => !fundi.verified).length;

  return (
    <>
      <AdminPageHeader
        title="Fundis"
        description={`${fundis.length} fundis · ${waiting} waiting for verification.`}
      />
      <FundisTable fundis={fundis} />
    </>
  );
}