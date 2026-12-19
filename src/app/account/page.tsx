import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BadgeCheck, Hourglass, MessageSquareQuote, Package, Plus, Wrench } from "lucide-react";
import { EditName } from "@/components/account/edit-name";
import { JobCard, PastJob, ReviewInvite } from "@/components/account/job-card";
import { AutoRefresh } from "@/components/auto-refresh";
import { TestModeNote } from "@/components/payments/test-mode-note";
import { OrderBadge } from "@/components/status-badge";
import { ButtonLink } from "@/components/ui/button";
import {
  DashboardSkeleton,
  EmptyState,
  IconTile,
  Page,
  PageHeader,
  SectionTitle,
  StatGrid,
  cardClass,
} from "@/components/ui/layout";
import { firstName, formatDay, formatPhone, formatRwf, plural } from "@/lib/format";
import { type AccountOrder, getAccount } from "@/lib/queries/account";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "My account", robots: { index: false } };

export default function AccountPage() {
  return (
    <Page>
      <Suspense fallback={<DashboardSkeleton />}>
        <Account />
      </Suspense>
    </Page>
  );
}

async function Account() {
  const user = await requireUser("/account");
  const { jobs, orders, fundiApplication, shopApplication } = await getAccount(user);

  const past = jobs.filter((job) => job.status === "COMPLETED" || job.status === "CANCELLED");
  const active = jobs.filter((job) => !past.includes(job));
  const quotes = active.flatMap((job) => job.quotes.filter((quote) => quote.status === "SENT"));
  const coming = orders.filter((order) => !["DELIVERED", "REJECTED"].includes(order.status));
  const done = past.filter((job) => job.status === "COMPLETED");
  const toReview = done.filter((job) => !job.rating && job.fundi);
  const waitingFor =
    fundiApplication?.status === "PENDING"
      ? "fundi"
      : shopApplication?.status === "PENDING"
        ? "partner shop"
        : null;

  return (
    <>
      <AutoRefresh />
      <PageHeader
        eyebrow="My account"
        title={`Hello, ${firstName(user.name)}`}
        action={
          <ButtonLink href="/services">
            <Plus className="h-4 w-4" aria-hidden="true" />
            Book a fix
          </ButtonLink>
        }
      >
        <p>
          {quotes.length > 0
            ? `You have ${plural(quotes.length, "quote")} to compare.`
            : active.length > 0
              ? "Here is what's happening with your jobs."
              : "Your jobs, quotes and orders in one place."}
        </p>
      </PageHeader>
      <TestModeNote className="mt-6" />

      {waitingFor && (
        <div className="mt-8 flex items-start gap-4 rounded-3xl bg-soft p-5">
          <Hourglass className="mt-0.5 h-5 w-5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
          <p>
            <strong className="font-medium">We are checking your {waitingFor} application.</strong>{" "}
            <span className="text-fg/75">
              When it is approved, your {waitingFor === "fundi" ? "fundi" : "shop"} portal opens here.
            </span>
          </p>
        </div>
      )}

      <div className="mt-10">
        <StatGrid
          stats={[
            { label: "Active jobs", value: String(active.length), note: "Requested or in progress", icon: Wrench },
            { label: "Quotes", value: String(quotes.length), note: "Waiting for your answer", icon: MessageSquareQuote },
            { label: "Deliveries", value: String(coming.length), note: "Orders on the way", icon: Package },
            { label: "Jobs done", value: String(done.length), note: "Finished with KoFi", icon: BadgeCheck },
          ]}
        />
      </div>

      {toReview.length > 0 && (
        <section id="reviews" className="mt-16">
          <SectionTitle title="How did it go?" note="Your review helps other homes in Kigali choose." />
          <ul className="mt-6 grid gap-4 lg:grid-cols-2">
            {toReview.map((job) => (
              <ReviewInvite key={job.id} job={job} />
            ))}
          </ul>
        </section>
      )}

      <section className="mt-16" aria-labelledby="jobs">
        <SectionTitle id="jobs" title="My jobs" />
        <div className="mt-6 grid gap-5">
          {active.length > 0 ? (
            active.map((job) => <JobCard key={job.id} job={job} />)
          ) : (
            <EmptyState
              icon={Wrench}
              title="Nothing to fix right now"
              action={
                <>
                  <ButtonLink href="/services">See fixed prices</ButtonLink>
                  <ButtonLink href="/quote" variant="outline">
                    Get a quote
                  </ButtonLink>
                </>
              }
            >
              When something breaks, book a verified fundi in two minutes.
            </EmptyState>
          )}
        </div>
      </section>

      <section id="orders" className="mt-16">
        <SectionTitle title="My material orders" />
        <div className="mt-6">
          {orders.length > 0 ? (
            <ul className={`${cardClass} divide-y divide-fg/10 overflow-hidden`}>
              {orders.map((order) => (
                <OrderRow key={order.id} order={order} />
              ))}
            </ul>
          ) : (
            <EmptyState
              icon={Package}
              title="No orders yet"
              action={
                <ButtonLink href="/materials" variant="outline">
                  See materials
                </ButtonLink>
              }
            >
              Need paint, pipes or tiles? Order from checked shops and we deliver.
            </EmptyState>
          )}
        </div>
      </section>

      {past.length > 0 && (
        <section className="mt-16">
          <SectionTitle title="Past jobs" />
          <ul className={`${cardClass} mt-6 divide-y divide-fg/10`}>
            {past.map((job) => (
              <PastJob key={job.id} job={job} />
            ))}
          </ul>
        </section>
      )}

      <section className="mt-16">
        <SectionTitle title="My details" />
        <div className={`${cardClass} mt-6 grid gap-8 p-5 sm:p-8 md:grid-cols-2`}>
          <EditName key={user.name} name={user.name} />
          <div>
            <p className="text-sm font-medium">Phone number</p>
            <p className="mt-2 text-lg">{formatPhone(user.phone)}</p>
            <p className="mt-1 text-sm text-fg/65">You log in with this number.</p>
          </div>
        </div>
      </section>
    </>
  );
}

function OrderRow({ order }: { order: AccountOrder }) {
  const items = order.items.reduce((sum, item) => sum + item.quantity, 0);
  const total = order.items.reduce((sum, item) => sum + item.price * item.quantity, order.deliveryFee);
  return (
    <li>
      <Link
        href={`/orders/${order.id}`}
        className="group flex flex-wrap items-center gap-x-4 gap-y-3 p-5 transition hover:bg-faint focus-visible:-outline-offset-2 sm:px-8"
      >
        <span className="hidden sm:block">
          <IconTile icon={Package} />
        </span>
        <span className="min-w-0 flex-1 basis-48">
          <span className="block font-medium">{order.shop.name}</span>
          <span className="block text-sm text-fg/65">
            {plural(items, "item")} · {formatRwf(total)} · {formatDay(order.deliveryDate)}
          </span>
        </span>
        <OrderBadge status={order.status} />
        <ArrowRight
          className="h-4 w-4 text-fg/50 transition group-hover:translate-x-1 group-hover:text-fg"
          aria-hidden="true"
        />
      </Link>
    </li>
  );
}
