import { Suspense } from "react";
import type { Metadata } from "next";
import { Banknote, Hourglass, Inbox, PackageCheck, ShieldCheck, Truck } from "lucide-react";
import { AutoRefresh } from "@/components/auto-refresh";
import { NoProfile } from "@/components/no-profile";
import { ShopOrderCard } from "@/components/shop-order-card";
import { OrderBadge, PaymentBadge } from "@/components/status-badge";
import { AddProduct, StockList } from "@/components/stock-list";
import { ButtonLink } from "@/components/ui/button";
import {
  DashboardSkeleton,
  EmptyState,
  Page,
  PageHeader,
  SectionTitle,
  StatGrid,
  cardClass,
} from "@/components/ui/layout";
import { formatDay, formatRwf, plural, shortRef } from "@/lib/format";
import { getShopPortal } from "@/lib/queries/shop";
import { requireRole } from "@/lib/session";

export const metadata: Metadata = { title: "Shop portal", robots: { index: false } };

const OPEN = ["PLACED", "CONFIRMED", "OUT_FOR_DELIVERY"];

export default function ShopPage() {
  return (
    <Page>
      <Suspense fallback={<DashboardSkeleton />}>
        <ShopPortal />
      </Suspense>
    </Page>
  );
}

async function ShopPortal() {
  const user = await requireRole("/shop", "SHOP", "ADMIN");
  const portal = await getShopPortal(user.id);
  if (!portal) return <NoProfile portal="shop" isAdmin={user.role === "ADMIN"} />;

  const { shop, orders } = portal;

  if (shop.status !== "APPROVED") {
    return (
      <>
        <PageHeader eyebrow="Shop portal" title={shop.name} />
        <div className="mt-10">
          <EmptyState
            icon={Hourglass}
            title={shop.status === "PENDING" ? "We are checking your shop" : "Your shop was not approved"}
            action={
              <ButtonLink href="/contact" variant="outline">
                Contact KoFi
              </ButtonLink>
            }
          >
            {shop.status === "PENDING"
              ? "When your shop is approved, you can add products and receive orders here."
              : "Talk to us if you think this is a mistake."}
          </EmptyState>
        </div>
      </>
    );
  }

  const open = orders
    .filter((order) => OPEN.includes(order.status))
    .sort((a, b) => OPEN.indexOf(a.status) - OPEN.indexOf(b.status));
  const closed = orders.filter((order) => !OPEN.includes(order.status));
  const total = (status: string, list = orders) =>
    list
      .flatMap((order) => order.payments)
      .filter((payment) => payment.status === status)
      .reduce((sum, payment) => sum + payment.amount, 0);
  const count = (status: string) => orders.filter((order) => order.status === status).length;

  return (
    <>
      <AutoRefresh />
      <PageHeader eyebrow="Shop portal" title={shop.name}>
        <p>
          {shop.deliveryTime} delivery for {formatRwf(shop.deliveryFee)} to {shop.deliversTo.join(", ")}
        </p>
      </PageHeader>

      <div className="mt-10">
        <StatGrid
          stats={[
            { label: "New orders", value: String(count("PLACED")), note: "Waiting for you", icon: Inbox },
            { label: "On the road", value: String(count("OUT_FOR_DELIVERY")), note: "With your driver", icon: Truck },
            { label: "Held for you", value: formatRwf(total("HELD", open)), note: "Released on delivery", icon: ShieldCheck },
            { label: "Paid out", value: formatRwf(total("RELEASED")), note: "From delivered orders", icon: Banknote },
          ]}
        />
      </div>

      <section className="mt-16">
        <SectionTitle title="Orders to prepare" note="Confirm, send, then type the customer's code on delivery." />
        <div className="mt-6 grid gap-5">
          {open.length > 0 ? (
            open.map((order) => <ShopOrderCard key={order.id} order={order} />)
          ) : (
            <EmptyState icon={PackageCheck} title="All orders are done">
              Keep this page open. New orders appear by themselves.
            </EmptyState>
          )}
        </div>
      </section>

      <section id="products" className="mt-16">
        <SectionTitle title="My products" note="Customers can only order what is in stock." />
        <div className="mt-6 grid justify-items-start gap-5 *:last:w-full">
          <AddProduct />
          <StockList products={shop.products} />
        </div>
      </section>

      {closed.length > 0 && (
        <section className="mt-16">
          <SectionTitle title="Past orders" />
          <ul className={`${cardClass} mt-6 divide-y divide-ink/10`}>
            {closed.map((order) => (
              <li key={order.id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 p-5 sm:px-7">
                <div>
                  <p className="font-medium">{order.customerName}</p>
                  <p className="text-sm text-ink/65">
                    Order {shortRef(order.id)} · {formatDay(order.deliveryDate)} ·{" "}
                    {plural(order.items.reduce((sum, item) => sum + item.quantity, 0), "item")} ·{" "}
                    {formatRwf(order.items.reduce((sum, item) => sum + item.price * item.quantity, order.deliveryFee))}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {order.payments[0] && (
                    <PaymentBadge status={order.payments[0].status} closed={order.status === "REJECTED"} />
                  )}
                  <OrderBadge status={order.status} />
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
