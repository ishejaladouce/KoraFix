import { Suspense } from "react";
import type { Metadata } from "next";
import { Wrench } from "lucide-react";
import { type AdminSearchParams, AdminPageHeader, AdminSkeleton, Cell, DataTable, ListToolbar, Row, readFilter } from "@/components/admin/ui";
import { JobBadge } from "@/components/status-badge";
import { formatDay, formatPhone, formatRwf, plural, shortRef } from "@/lib/format";
import { listJobs } from "@/lib/queries/admin";
import { JOB_LABEL, SLOT_LABEL } from "@/lib/status";

export const metadata: Metadata = { title: "Jobs" };

const filters = Object.entries(JOB_LABEL).map(([value, label]) => ({ value, label }));

export default function AdminJobsPage({ searchParams }: { searchParams: AdminSearchParams }) {
  return (
    <Suspense fallback={<AdminSkeleton />}>
      <Content searchParams={searchParams} />
    </Suspense>
  );
}

async function Content({ searchParams }: { searchParams: AdminSearchParams }) {
  const filter = await readFilter(searchParams);
  const { rows, counts } = await listJobs(filter);

  return (
    <>
      <AdminPageHeader title="Jobs" description="Quick fixes and quote requests from customers." />
      <ListToolbar path="/admin/jobs" filters={filters} counts={counts} {...filter} placeholder="Search jobs" />
      <DataTable icon={Wrench} empty={rows.length === 0} filtered={Boolean(filter.q || filter.status)} emptyTitle="No jobs yet" emptyText="When a customer books a repair or asks for a quote, it appears here." head={["Job", "Customer", "Visit", "Fundi", "Price", "Status"]}>
        {rows.map((job) => (
          <Row key={job.id}>
            <Cell label="Job" main>
              <p className="font-medium">{job.title}</p>
              <p className="text-sm text-fg/65">
                {job.kind === "QUOTE" ? "Quote" : "Quick fix"} · {shortRef(job.id)}
              </p>
            </Cell>
            <Cell label="Customer">
              <p>{job.customerName}</p>
              <p className="text-fg/65">{formatPhone(job.customerPhone)}</p>
            </Cell>
            <Cell label="Visit">
              <p>
                {formatDay(job.date)}, {SLOT_LABEL[job.slot].toLowerCase()}
              </p>
              <p className="text-fg/65">{job.area}</p>
            </Cell>
            <Cell label="Fundi">
              {job.fundi?.name ?? (
                <span className="text-fg/65">
                  {job._count.quotes > 0 ? plural(job._count.quotes, "quote") : "Not yet"}
                </span>
              )}
            </Cell>
            <Cell label="Price">
              {job.price ? formatRwf(job.price) : <span className="text-fg/65">Not set</span>}
            </Cell>
            <Cell label="Status">
              <JobBadge status={job.status} />
            </Cell>
          </Row>
        ))}
      </DataTable>
    </>
  );
}
