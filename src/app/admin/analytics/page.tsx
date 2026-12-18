import { Suspense } from "react";
import type { Metadata } from "next";
import { CircleCheck, Repeat, Star, Users } from "lucide-react";
import { RankedBars } from "@/components/admin/charts";
import { AdminPageHeader, AdminSkeleton, Card } from "@/components/admin/ui";
import { StatGrid } from "@/components/ui/layout";
import { plural } from "@/lib/format";
import { getAnalytics } from "@/lib/queries/admin";
import { METHOD_LABEL } from "@/lib/status";

export const metadata: Metadata = { title: "Analytics" };

export default function AnalyticsPage() {
  return (
    <Suspense fallback={<AdminSkeleton />}>
      <Content />
    </Suspense>
  );
}

async function Content() {
  const data = await getAnalytics();

  return (
    <>
      <AdminPageHeader
        title="Analytics"
        description="What customers book, where they live and how they pay."
      />

      <div className="mt-8">
        <StatGrid
          stats={[
            {
              label: "Average rating",
              value: data.rating ? `${data.rating.toFixed(1)} / 5` : "No ratings",
              note: `From ${plural(data.ratingCount, "customer rating")}`,
              icon: Star,
            },
            {
              label: "Completed",
              value: data.finishedRate === null ? "None yet" : `${data.finishedRate}%`,
              note: "Of jobs that have ended",
              icon: CircleCheck,
            },
            { label: "Customers", value: String(data.customers), note: "Who booked a job", icon: Users },
            { label: "Came back", value: String(data.returning), note: "Booked more than once", icon: Repeat },
          ]}
        />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-2">
        <Card title="Top services" note="Number of bookings">
          <RankedBars data={data.services} />
        </Card>
        <Card title="Busiest areas" note="Number of jobs">
          <RankedBars data={data.areas} />
        </Card>
        <Card title="Best-selling materials" note="Value of orders">
          <RankedBars data={data.products} money />
        </Card>
        <Card title="Busiest fundis" note="Jobs done">
          <RankedBars data={data.fundis} />
        </Card>
        <Card title="How customers pay" note="Money received" className="xl:col-span-2">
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
