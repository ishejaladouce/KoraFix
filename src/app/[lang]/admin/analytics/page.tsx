import { Suspense } from "react";
import type { Metadata } from "next";
import { CircleCheck, Repeat, Star, Users } from "lucide-react";
import { RankedBars } from "@/components/admin/charts";
import { AdminPageHeader, AdminSkeleton, Card } from "@/components/admin/ui";
import { StatGrid } from "@/components/ui/layout";
import { getAnalytics } from "@/lib/queries/admin";
import { METHOD_LABEL } from "@/lib/status";
import { getT } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Analytics") };
}

export default function AnalyticsPage() {
  return (
    <Suspense fallback={<AdminSkeleton />}>
      <Content />
    </Suspense>
  );
}

async function Content() {
  const t = await getT();
  const data = await getAnalytics();

  return (
    <>
      <AdminPageHeader
        title={t("Analytics")}
        description={t("What customers book, where they live and how they pay.")}
      />

      <div className="mt-8">
        <StatGrid
          stats={[
            {
              label: t("Average rating"),
              value: data.rating ? `${data.rating.toFixed(1)} / 5` : t("No ratings"),
              note: t("From {}", t.count(data.ratingCount, "{} customer rating", "{} customer ratings")),
              icon: Star,
            },
            {
              label: t("Completed"),
              value: data.finishedRate === null ? t("None yet") : `${data.finishedRate}%`,
              note: t("Of jobs that have ended"),
              icon: CircleCheck,
            },
            { label: t("Customers"), value: String(data.customers), note: t("Who booked a job"), icon: Users },
            { label: t("Came back"), value: String(data.returning), note: t("Booked more than once"), icon: Repeat },
          ]}
        />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-2">
        <Card title={t("Top services")} note={t("Number of bookings")}>
          <RankedBars data={data.services} />
        </Card>
        <Card title={t("Busiest areas")} note={t("Number of jobs")}>
          <RankedBars data={data.areas} />
        </Card>
        <Card title={t("Best-selling materials")} note={t("Value of orders")}>
          <RankedBars data={data.products} money />
        </Card>
        <Card title={t("Busiest fundis")} note={t("Jobs done")}>
          <RankedBars data={data.fundis} />
        </Card>
        <Card title={t("How customers pay")} note={t("Money received")} className="xl:col-span-2">
          <RankedBars
            data={data.methods
              .map((row) => ({ label: METHOD_LABEL[row.method], value: row.amount }))
              .sort((a, b) => b.value - a.value)}
            money
          />
        </Card>
      </div>
    </>
  );
}
