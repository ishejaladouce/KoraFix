import { Suspense } from "react";
import type { Metadata } from "next";
import { Wrench } from "lucide-react";
import { type AdminSearchParams, AdminPageHeader, AdminSkeleton, Cell, DataTable, ListToolbar, Row, readFilter } from "@/components/admin/ui";
import { JobBadge } from "@/components/status-badge";
import { formatPhone, formatRwf, shortRef } from "@/lib/format";
import { listJobs } from "@/lib/queries/admin";
import { JOB_LABEL, SLOT_LABEL } from "@/lib/status";
import { getT } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Jobs") };
}

const filters = Object.entries(JOB_LABEL).map(([value, label]) => ({ value, label }));

export default function AdminJobsPage({ searchParams }: { searchParams: AdminSearchParams }) {
  return (
    <Suspense fallback={<AdminSkeleton />}>
      <Content searchParams={searchParams} />
    </Suspense>
  );
}

async function Content({ searchParams }: { searchParams: AdminSearchParams }) {
  const t = await getT();
  const filter = await readFilter(searchParams);
  const { rows, counts } = await listJobs(filter);

  return (
    <>
      <AdminPageHeader title={t("Jobs")} description={t("Quick fixes and quote requests from customers.")} />
      <ListToolbar path="/admin/jobs" filters={filters} counts={counts} {...filter} placeholder={t("Search jobs")} />
      <DataTable icon={Wrench} empty={rows.length === 0} filtered={Boolean(filter.q || filter.status)} emptyTitle={t("No jobs yet")} emptyText={t("When a customer books a repair or asks for a quote, it appears here.")} head={[t("Job"), t("Customer"), t("Visit"), t("Fundi"), t("Price"), t("Status")]}>
        {rows.map((job) => (
          <Row key={job.id}>
            <Cell label={t("Job")} main>
              <p className="font-medium">{job.title}</p>
              <p className="text-sm text-fg/65">
                {job.kind === "QUOTE" ? t("Quote") : t("Quick fix")} · {shortRef(job.id)}
              </p>
            </Cell>
            <Cell label={t("Customer")}>
              <p>{job.customerName}</p>
              <p className="text-fg/65">{formatPhone(job.customerPhone)}</p>
            </Cell>
            <Cell label={t("Visit")}>
              <p>
                {t.day(job.date)}, {t.say(SLOT_LABEL[job.slot]).toLowerCase()}
              </p>
              <p className="text-fg/65">{job.area}</p>
            </Cell>
            <Cell label={t("Fundi")}>
              {job.fundi?.name ?? (
                <span className="text-fg/65">
                  {job._count.quotes > 0 ? t.count(job._count.quotes, "{} quote", "{} quotes") : t("Not yet")}
                </span>
              )}
            </Cell>
            <Cell label={t("Price")}>
              {job.price ? formatRwf(job.price) : <span className="text-fg/65">{t("Not set")}</span>}
            </Cell>
            <Cell label={t("Status")}>
              <JobBadge status={job.status} />
            </Cell>
          </Row>
        ))}
      </DataTable>
    </>
  );
}
