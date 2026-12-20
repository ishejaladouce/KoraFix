import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BadgeCheck, ClipboardList, MessageSquareQuote, Package, Plus, Wrench } from "lucide-react";
import { EditName } from "@/components/account/edit-name";
import { JobCard, PastJob, ReviewInvite } from "@/components/account/job-card";
import { Announce } from "@/components/announce";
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
import { firstName, formatPhone, formatRwf } from "@/lib/format";
import { type AccountOrder, getAccount } from "@/lib/queries/account";
import { customerJobStep, customerOrderStep } from "@/lib/next-step";
import { getApplication } from "@/lib/applications";
import { requireUser } from "@/lib/session";
import { getT } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("My account"), robots: { index: false } };
}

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
  const t = await getT();
  const user = await requireUser("/account");
  const [{ jobs, orders }, application] = await Promise.all([getAccount(user), getApplication(user)]);

  const past = jobs.filter((job) => job.status === "COMPLETED" || job.status === "CANCELLED");
  const active = jobs.filter((job) => !past.includes(job));
  const quotes = active.flatMap((job) => job.quotes.filter((quote) => quote.status === "SENT"));
  const coming = orders.filter((order) => !["DELIVERED", "REJECTED"].includes(order.status));
  const done = past.filter((job) => job.status === "COMPLETED");
  const toReview = done.filter((job) => !job.rating && job.fundi);

  const news = [
    ...jobs.map((job) => ({ id: job.id, step: customerJobStep(t, job) })),
    ...orders.map((order) => ({ id: order.id, step: customerOrderStep(t, order) })),
  ].flatMap(({ id, step }) => (step ? [{ id, ...step }] : []));

  return (
    <>
      <AutoRefresh />
      <Announce news={news} />
      <PageHeader
        eyebrow={t("My account")}
        title={t("Hello, {}", firstName(user.name))}
        action={
          <ButtonLink href="/services">
            <Plus className="h-4 w-4" aria-hidden="true" />
            {t("Book a fix")}
          </ButtonLink>
        }
      >
        <p>
          {quotes.length > 0
            ? t("You have {} to compare.", t.count(quotes.length, "{} quote", "{} quotes"))
            : active.length > 0
              ? t("Here is what's happening with your jobs.")
              : t("Your jobs, quotes and orders in one place.")}
        </p>
      </PageHeader>
      {application && (
        <Link
          href="/application"
          className={`${cardClass} group mt-8 flex items-center gap-4 p-5 transition hover:border-fg/30`}
        >
          <IconTile icon={ClipboardList} />
          <span className="min-w-0 flex-1 font-medium">
            {application.status === "PENDING"
              ? t("Your application is being reviewed")
              : t("Your application was not approved")}
          </span>
          <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" aria-hidden="true" />
        </Link>
      )}
      <TestModeNote className="mt-6" />

      <div className="mt-10">
        <StatGrid
          stats={[
            { label: t("Active jobs"), value: String(active.length), note: t("Requested or in progress"), icon: Wrench },
            { label: t("Quotes"), value: String(quotes.length), note: t("Waiting for your answer"), icon: MessageSquareQuote },
            { label: t("Deliveries"), value: String(coming.length), note: t("Orders on the way"), icon: Package },
            { label: t("Jobs done"), value: String(done.length), note: t("Finished with KoFi"), icon: BadgeCheck },
          ]}
        />
      </div>

      {toReview.length > 0 && (
        <section id="reviews" className="mt-16">
          <SectionTitle title={t("How did it go?")} note={t("Your review helps other homes in Kigali choose.")} />
          <ul className="mt-6 grid gap-4 lg:grid-cols-2">
            {toReview.map((job) => (
              <ReviewInvite key={job.id} job={job} />
            ))}
          </ul>
        </section>
      )}

      <section className="mt-16" aria-labelledby="jobs">
        <SectionTitle id="jobs" title={t("My jobs")} />
        <div className="mt-6 grid grid-cols-1 gap-5">
          {active.length > 0 ? (
            active.map((job) => <JobCard key={job.id} job={job} />)
          ) : (
            <EmptyState
              icon={Wrench}
              title={t("Nothing to fix right now")}
              action={
                <>
                  <ButtonLink href="/services">{t("See fixed prices")}</ButtonLink>
                  <ButtonLink href="/quote" variant="outline">
                    {t("Get a quote")}
                  </ButtonLink>
                </>
              }
            >
              {t("When something breaks, book a verified fundi in two minutes.")}
            </EmptyState>
          )}
        </div>
      </section>

      <section id="orders" className="mt-16">
        <SectionTitle title={t("My material orders")} />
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
              title={t("No orders yet")}
              action={
                <ButtonLink href="/materials" variant="outline">
                  {t("See materials")}
                </ButtonLink>
              }
            >
              {t("Need paint, pipes or tiles? Order from checked shops and we deliver.")}
            </EmptyState>
          )}
        </div>
      </section>

      {past.length > 0 && (
        <section className="mt-16">
          <SectionTitle title={t("Past jobs")} />
          <ul className={`${cardClass} mt-6 divide-y divide-fg/10`}>
            {past.map((job) => (
              <PastJob key={job.id} job={job} />
            ))}
          </ul>
        </section>
      )}

      <section className="mt-16">
        <SectionTitle title={t("My details")} />
        <div className={`${cardClass} mt-6 grid gap-8 p-5 sm:p-8 md:grid-cols-2`}>
          <EditName key={user.name} name={user.name} />
          <div>
            <p className="text-sm font-medium">{t("Phone number")}</p>
            <p className="mt-2 text-lg">{formatPhone(user.phone)}</p>
            <p className="mt-1 text-sm text-fg/65">{t("You log in with this number.")}</p>
          </div>
        </div>
      </section>
    </>
  );
}

async function OrderRow({ order }: { order: AccountOrder }) {
  const t = await getT();
  const step = customerOrderStep(t, order);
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
            {t.count(items, "{} item", "{} items")} · {formatRwf(total)} · {t.day(order.deliveryDate)}
          </span>
          {(step?.mood === "act" || step?.mood === "problem") && (
            <span className="mt-1 block text-sm font-medium">{t("Next step: {}", step.title)}</span>
          )}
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
