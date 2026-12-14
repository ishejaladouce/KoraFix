import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { ColumnChart, TrendChart } from "@/components/admin/charts";
import { AdminPageHeader, Card, StatCard } from "@/components/admin/ui";
import { jobsPerWeek, moneyPerWeek, sum, visitorsLast14Days } from "@/data/analytics";
import { fundis, jobs, orders, payments } from "@/data/sample";
import { formatRwf } from "@/data/services";

export default function AdminOverviewPage() {
  const total = (status: string) =>
    payments.filter((p) => p.status === status).reduce((s, p) => s + p.amount, 0);

  const stats = [
    {
      label: "Open jobs",
      value: String(jobs.filter((j) => j.status !== "completed" && j.status !== "cancelled").length),
      note: "Not yet completed",
    },
    {
      label: "Open orders",
      value: String(orders.filter((o) => o.status !== "delivered" && o.status !== "rejected").length),
      note: "Not yet delivered",
    },
    { label: "Money held", value: formatRwf(total("held")), note: "Waiting for confirmation" },
    { label: "Paid out", value: formatRwf(total("released")), note: "To fundis and shops" },
  ];

  const attention = [
    { text: "Fundis to verify", count: fundis.filter((f) => !f.verified).length, href: "/admin/fundis" },
    { text: "Jobs without a fundi", count: jobs.filter((j) => j.status === "requested").length, href: "/admin/jobs" },
    { text: "Orders to confirm", count: orders.filter((o) => o.status === "placed").length, href: "/admin/orders" },
    { text: "Payments on hold", count: payments.filter((p) => p.status === "held").length, href: "/admin/payments" },
  ];

  return (
    <>
      <AdminPageHeader title="Overview" description="Everything happening on KoFi today." />

      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <StatCard key={stat.label} {...stat} />
        ))}
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-3">
        <Card title="Money through KoFi" note="Last 6 weeks · sample data" className="xl:col-span-2">
          <p className="-mt-2 mb-4 font-serif text-3xl">{formatRwf(sum(moneyPerWeek))}</p>
          <ColumnChart data={moneyPerWeek} name="Money" money />
        </Card>

        <Card title="Needs attention">
          <ul className="divide-y divide-ink/10">
            {attention.map((item) => (
              <li key={item.text}>
                <Link
                  href={item.href}
                  className="group flex items-center justify-between gap-4 py-4 first:pt-0"
                >
                  <span className="text-sm">
                    <span className="mr-3 font-serif text-2xl">{item.count}</span>
                    {item.text}
                  </span>
                  <ArrowUpRight
                    size={16}
                    strokeWidth={1.5}
                    className="text-ink/40 transition-colors group-hover:text-ink"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </Card>

        <Card title="Website visitors" note="Last 14 days · sample data" className="xl:col-span-2">
          <p className="-mt-2 mb-4 font-serif text-3xl">{sum(visitorsLast14Days).toLocaleString("en-US")}</p>
          <TrendChart data={visitorsLast14Days} name="Visitors" />
        </Card>

        <Card title="Jobs per week" note="Sample data">
          <p className="-mt-2 mb-4 font-serif text-3xl">{sum(jobsPerWeek)}</p>
          <ColumnChart data={jobsPerWeek} name="Jobs" />
        </Card>
      </div>
    </>
  );
}