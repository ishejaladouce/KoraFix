import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight, Banknote, CircleCheck, Package, ShieldCheck, Wrench } from "lucide-react";
import { WeekChart } from "@/components/admin/charts";
import { AdminPageHeader, AdminSkeleton, Card } from "@/components/admin/ui";
import { AutoRefresh } from "@/components/auto-refresh";
import { JobBadge } from "@/components/status-badge";
import { StatGrid } from "@/components/ui/layout";
import { formatDay, formatRwf } from "@/lib/format";
import { getOverview } from "@/lib/queries/admin";

const sum = (points: { value: number }[]) => points.reduce((total, point) => total + point.value, 0);

export default function AdminOverviewPage() {
  return (
    <Suspense fallback={<AdminSkeleton />}>
      <Content />
    </Suspense>
  );
}

async function Content() {
  const data = await getOverview();
  const attention = data.attention.filter((item) => item.count > 0);

  return (
    <>
      <AutoRefresh seconds={30} />
      <AdminPageHeader title="Overview" description="Everything happening on KoFi right now." />

      <div className="mt-8">
        <StatGrid
          stats={[
            { label: "Money held", value: formatRwf(data.held), note: "Safe until jobs are done", icon: ShieldCheck },
            { label: "Paid out", value: formatRwf(data.released), note: "To fundis and shops", icon: Banknote },
            { label: "Open jobs", value: String(data.openJobs), note: "Not finished yet", icon: Wrench },
            { label: "Open orders", value: String(data.openOrders), note: "Not delivered yet", icon: Package },
          ]}
        />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1fr_340px]">
        <Card title="Money through KoFi" note="Payments received per week, last 7 weeks">
          <p className="mb-5 font-heading text-3xl font-semibold tracking-tight">
            {formatRwf(sum(data.moneyPerWeek))}
          </p>
          <WeekChart data={data.moneyPerWeek} name="Received" money />
        </Card>

        <Card title="Needs your attention">
          {attention.length > 0 ? (
            <ul className="-my-1 divide-y divide-ink/10">
              {attention.map((item) => (
                <li key={item.text}>
                  <Link href={item.href} className="group flex items-center gap-4 py-3">
                    <span className="flex h-10 min-w-10 items-center justify-center rounded-full bg-beige px-2 font-medium tabular-nums">
                      {item.count}
                    </span>
                    <span className="flex-1">{item.text}</span>
                    <ArrowRight
                      className="h-4 w-4 text-ink/50 transition group-hover:translate-x-1 group-hover:text-ink"
                      aria-hidden="true"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="flex items-center gap-3 rounded-2xl bg-cream p-5">
              <CircleCheck className="h-5 w-5 shrink-0" aria-hidden="true" />
              All done. Nothing is waiting for you.
            </p>
          )}
        </Card>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-2">
        <Card title="Jobs per week" note="By visit date, up to next week">
          <p className="mb-5 font-heading text-3xl font-semibold tracking-tight">{sum(data.jobsPerWeek)}</p>
          <WeekChart data={data.jobsPerWeek} name="Jobs" />
        </Card>

        <Card title="Latest jobs" href="/admin/jobs">
          <ul className="-my-3 divide-y divide-ink/10">
            {data.latest.map((job) => (
              <li key={job.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 py-3">
                <div className="min-w-0">
                  <p className="font-medium">{job.title}</p>
                  <p className="text-sm text-ink/65">
                    {job.customerName} · {job.area} · {formatDay(job.date)}
                  </p>
                </div>
                <JobBadge status={job.status} />
              </li>
            ))}
            {data.latest.length === 0 && <li className="py-3 text-ink/70">No jobs yet.</li>}
          </ul>
        </Card>
      </div>
    </>
  );
}
