import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight, Banknote, CircleCheck, Package, ShieldCheck, Wrench } from "lucide-react";
import { WeekChart } from "@/components/admin/charts";
import { AdminPageHeader, AdminSkeleton, Card } from "@/components/admin/ui";
import { AutoRefresh } from "@/components/auto-refresh";
import { JobBadge } from "@/components/status-badge";
import { ButtonLink } from "@/components/ui/button";
import { Dots, StatGrid } from "@/components/ui/layout";
import { formatRwf } from "@/lib/format";
import { getOverview } from "@/lib/queries/admin";
import { getT } from "@/i18n/server";

const sum = (points: { value: number }[]) => points.reduce((total, point) => total + point.value, 0);

export default function AdminOverviewPage() {
  return (
    <Suspense fallback={<AdminSkeleton />}>
      <Content />
    </Suspense>
  );
}

async function Content() {
  const t = await getT();
  const data = await getOverview();
  const attention = data.attention.filter((item) => item.count > 0);

  return (
    <>
      <AutoRefresh seconds={30} />
      <AdminPageHeader title={t("Overview")} description={t("Everything happening on KoFi right now.")} />

      {!data.hasServices && (
        <div className="theme-light relative isolate mt-8 flex flex-wrap items-center justify-between gap-5 overflow-hidden rounded-3xl p-6 sm:p-8">
          <Dots />
          <div>
            <h2 className="text-2xl sm:text-3xl">{t("Start here: add your services")}</h2>
            <p className="mt-1.5 text-fg/75">{t("Customers can book as soon as the first one is on the website.")}</p>
          </div>
          <ButtonLink href="/admin/services">{t("Add services")}</ButtonLink>
        </div>
      )}

      <div className="mt-8">
        <StatGrid
          stats={[
            { label: t("Money held"), value: formatRwf(data.held), note: t("Safe until jobs are done"), icon: ShieldCheck },
            { label: t("Paid out"), value: formatRwf(data.released), note: t("To fundis and shops"), icon: Banknote },
            { label: t("Open jobs"), value: String(data.openJobs), note: t("Not finished yet"), icon: Wrench },
            { label: t("Open orders"), value: String(data.openOrders), note: t("Not delivered yet"), icon: Package },
          ]}
        />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1fr_340px]">
        <Card title={t("Money through KoFi")} note={t("Payments received per week, last 7 weeks")}>
          <p className="mb-5 font-heading text-3xl font-semibold tracking-tight">
            {formatRwf(sum(data.moneyPerWeek))}
          </p>
          <WeekChart data={data.moneyPerWeek} name={t("Received")} money />
        </Card>

        <Card title={t("Needs your attention")}>
          {attention.length > 0 ? (
            <ul className="-my-1 divide-y divide-fg/10">
              {attention.map((item) => (
                <li key={item.text}>
                  <Link href={item.href} className="group flex items-center gap-4 py-3">
                    <span className="flex h-10 min-w-10 items-center justify-center rounded-full bg-soft px-2 font-medium tabular-nums">
                      {item.count}
                    </span>
                    <span className="flex-1">{t.say(item.text)}</span>
                    <ArrowRight
                      className="h-4 w-4 text-fg/50 transition group-hover:translate-x-1 group-hover:text-fg"
                      aria-hidden="true"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="flex items-center gap-3 rounded-2xl bg-faint p-5">
              <CircleCheck className="h-5 w-5 shrink-0" aria-hidden="true" />
              {t("All done. Nothing is waiting for you.")}
            </p>
          )}
        </Card>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-2">
        <Card title={t("Jobs per week")} note={t("By visit date, up to next week")}>
          <p className="mb-5 font-heading text-3xl font-semibold tracking-tight">{sum(data.jobsPerWeek)}</p>
          <WeekChart data={data.jobsPerWeek} name={t("Jobs")} />
        </Card>

        <Card title={t("Latest jobs")} href="/admin/jobs">
          <ul className="-my-3 divide-y divide-fg/10">
            {data.latest.map((job) => (
              <li key={job.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 py-3">
                <div className="min-w-0">
                  <p className="font-medium">{job.title}</p>
                  <p className="text-sm text-fg/65">
                    {job.customerName} · {job.area} · {t.day(job.date)}
                  </p>
                </div>
                <JobBadge status={job.status} />
              </li>
            ))}
            {data.latest.length === 0 && <li className="py-3 text-fg/70">{t("No jobs yet.")}</li>}
          </ul>
        </Card>
      </div>
    </>
  );
}
