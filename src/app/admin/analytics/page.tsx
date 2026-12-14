import type { Metadata } from "next";
import { RankedBars, TrendChart } from "@/components/admin/charts";
import { AdminPageHeader, Card } from "@/components/admin/ui";
import { busiestAreas, sum, topServices, visitorsLast14Days } from "@/data/analytics";

export const metadata: Metadata = { title: "Analytics" };

export default function AnalyticsPage() {
  return (
    <>
      <AdminPageHeader
        title="Analytics"
        description="Sample numbers until KoFi is live. Full visitor details are in Vercel Analytics."
      />

      <div className="mt-8 grid gap-4 xl:grid-cols-2">
        <Card title="Website visitors" note="Last 14 days" className="xl:col-span-2">
          <p className="-mt-2 mb-4 font-serif text-3xl">{sum(visitorsLast14Days).toLocaleString("en-US")}</p>
          <TrendChart data={visitorsLast14Days} name="Visitors" />
        </Card>

        <Card title="Top services" note="Jobs booked">
          <RankedBars data={topServices} name="Jobs" />
        </Card>

        <Card title="Busiest areas" note="Jobs booked">
          <RankedBars data={busiestAreas} name="Jobs" />
        </Card>
      </div>
    </>
  );
}