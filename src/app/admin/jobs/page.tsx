import type { Metadata } from "next";
import { StatusBadge } from "@/components/status-badge";
import { AdminPageHeader, DataTable, td } from "@/components/admin/ui";
import { getFundi, jobs } from "@/data/sample";
import { formatRwf } from "@/data/services";

export const metadata: Metadata = { title: "Jobs" };

export default function AdminJobsPage() {
  return (
    <>
      <AdminPageHeader title="Jobs" description={`${jobs.length} jobs: quick fixes and quote requests.`} />

      <DataTable head={["Job", "Customer", "Area · Date", "Fundi", "Price", "Status"]}>
        {jobs.map((job) => (
          <tr key={job.id}>
            <td className={td}>
              <p className="font-medium">{job.title}</p>
              <p className="text-xs text-ink/50">{job.kind === "quick_fix" ? "Quick fix" : "Quote"}</p>
            </td>
            <td className={td}>{job.customerName}</td>
            <td className={td}>
              {job.area} · {job.date}
            </td>
            <td className={td}>{getFundi(job.fundiId)?.name ?? "—"}</td>
            <td className={td}>{job.price ? formatRwf(job.price) : "—"}</td>
            <td className={td}>
              <StatusBadge status={job.status} />
            </td>
          </tr>
        ))}
      </DataTable>
    </>
  );
}