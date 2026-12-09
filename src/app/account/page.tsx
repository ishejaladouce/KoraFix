import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { QuoteCompare } from "@/components/quote-compare";
import { RateJob } from "@/components/rate-job";
import { StatusBadge } from "@/components/status-badge";
import { formatRwf } from "@/data/services";
import {
  CURRENT_CUSTOMER,
  getFundi,
  getShop,
  jobs,
  orderSubtotal,
  orders,
  quotes,
} from "@/data/sample";

export const metadata: Metadata = {
  title: "My account — KoFi",
};

export default function AccountPage() {
  const myJobs = jobs.filter((job) => job.customerName === CURRENT_CUSTOMER);
  const jobsWithOffers = myJobs.filter((job) => job.status === "quoted");
  const bookings = myJobs.filter((job) => job.status !== "quoted");
  const myOrders = orders.filter((order) => order.customerName === CURRENT_CUSTOMER);
  const firstName = CURRENT_CUSTOMER.split(" ")[0];

  return (
    <main className="mx-auto max-w-5xl px-5 py-14 sm:px-8 md:py-20">
      <p className="text-xs font-medium uppercase tracking-[0.2em] text-taupe">My account</p>
      <h1 className="mt-4 text-5xl leading-[1.05]">Hello, {firstName}</h1>
      <p className="mt-4 text-ink/60">Your jobs, offers and orders in one place.</p>

      {/* Offers to compare */}
      {jobsWithOffers.map((job) => {
        const offers = quotes
          .filter((quote) => quote.jobId === job.id)
          .flatMap((quote) => {
            const fundi = getFundi(quote.fundiId);
            return fundi ? [{ quote, fundi }] : [];
          });

        return (
          <section key={job.id} className="mt-16">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-3xl">Offers for “{job.title}”</h2>
              <StatusBadge status={job.status} />
            </div>
            <p className="mt-2 text-sm text-ink/60">
              {offers.length} fundis sent offers. Compare and choose.
            </p>
            <QuoteCompare offers={offers} />
          </section>
        );
      })}

      {/* Bookings */}
      <section className="mt-16">
        <h2 className="text-3xl">My bookings</h2>

        {bookings.length === 0 ? (
          <p className="mt-4 text-sm text-ink/50">No bookings yet.</p>
        ) : (
          <div className="mt-6 space-y-4">
            {bookings.map((job) => {
              const fundi = getFundi(job.fundiId);
              const active = job.status === "assigned" || job.status === "in_progress";

              return (
                <div key={job.id} className="rounded-2xl bg-white/60 p-6">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="text-2xl">{job.title}</h3>
                      <p className="mt-1 text-sm text-ink/60">
                        {job.date} · {job.slot} · {job.area}
                        {job.price ? ` · ${formatRwf(job.price)}` : ""}
                      </p>
                      {fundi && <p className="mt-1 text-sm text-ink/60">Fundi: {fundi.name}</p>}
                    </div>
                    <StatusBadge status={job.status} />
                  </div>

                  {active && (
                    <div className="mt-5 flex flex-wrap items-center gap-4 rounded-xl border border-ink/10 p-4">
                      <p className="font-serif text-3xl tracking-[0.3em]">{job.completionCode}</p>
                      <p className="max-w-xs text-xs text-ink/50">
                        Give this code to your fundi only when the job is done well.
                        Then we pay them.
                      </p>
                    </div>
                  )}

                  {job.status === "completed" && fundi && (
                    <div className="mt-5 border-t border-ink/10 pt-5">
                      <RateJob fundiName={fundi.name.split(" ")[0]} initial={job.rating} />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Material orders */}
      <section className="mt-16">
        <h2 className="text-3xl">My material orders</h2>

        {myOrders.length === 0 ? (
          <p className="mt-4 text-sm text-ink/50">No orders yet.</p>
        ) : (
          <div className="mt-6 space-y-4">
            {myOrders.map((order) => (
              <Link
                key={order.id}
                href={`/orders/${order.id}`}
                className="group flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-white/60 p-6 transition-colors hover:bg-white"
              >
                <div>
                  <h3 className="text-xl">{getShop(order.shopId)?.name}</h3>
                  <p className="mt-1 text-sm text-ink/60">
                    {order.deliveryDate} · {order.deliverySlot} ·{" "}
                    {formatRwf(orderSubtotal(order) + order.deliveryFee)}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <StatusBadge status={order.status} />
                  <ArrowUpRight
                    size={18}
                    strokeWidth={1.5}
                    className="text-ink/40 transition-colors group-hover:text-ink"
                  />
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}