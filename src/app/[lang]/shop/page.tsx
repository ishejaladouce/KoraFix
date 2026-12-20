import { Suspense } from "react";
import type { Metadata } from "next";
import { Banknote, Hourglass, Inbox, PackageCheck, ShieldCheck, Truck } from "lucide-react";
import { Announce } from "@/components/announce";
import { AutoRefresh } from "@/components/auto-refresh";
import { TestModeNote } from "@/components/payments/test-mode-note";
import { NoProfile } from "@/components/no-profile";
import { ShopOrderCard } from "@/components/shop-order-card";
import { OrderBadge, PaymentBadge } from "@/components/status-badge";
import { ProductManager } from "@/components/stock-list";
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
import { formatRwf, shortRef } from "@/lib/format";
import { shopOrderStep } from "@/lib/next-step";
import { getShopPortal } from "@/lib/queries/shop";
import { requireRole } from "@/lib/session";
import { getT } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Shop portal"), robots: { index: false } };
}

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
  const t = await getT();
  const user = await requireRole("/shop", "SHOP");
  const portal = await getShopPortal(user.id);
  if (!portal) return <NoProfile portal="shop" />;

  const { shop, orders } = portal;

  if (shop.status !== "APPROVED") {
    return (
      <>
        <PageHeader eyebrow={t("Shop portal")} title={shop.name} />
        <div className="mt-10">
          <EmptyState
            icon={Hourglass}
            title={shop.status === "PENDING" ? t("We are checking your shop") : t("Your shop was not approved")}
            action={
              <ButtonLink href="/contact" variant="outline">
                {t("Contact KoFi")}
              </ButtonLink>
            }
          >
            {shop.status === "PENDING"
              ? t("When your shop is approved, you can add products and receive orders here.")
              : t("Talk to us if you think this is a mistake.")}
          </EmptyState>
        </div>
      </>
    );
  }

  const open = orders
    .filter((order) => OPEN.includes(order.status))
    .sort((a, b) => OPEN.indexOf(a.status) - OPEN.indexOf(b.status));
  const steps = new Map(orders.map((order) => [order.id, shopOrderStep(t, order)]));
  const news = [...steps].flatMap(([id, step]) => (step ? [{ id, ...step }] : []));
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
      <Announce news={news} />
      <PageHeader eyebrow={t("Shop portal")} title={shop.name}>
        <p>
          {t("{} delivery for {} to {}", t.say(shop.deliveryTime), formatRwf(shop.deliveryFee), shop.deliversTo.join(", "))}
        </p>
      </PageHeader>
      <TestModeNote className="mt-6" />

      <div className="mt-10">
        <StatGrid
          stats={[
            { label: t("New orders"), value: String(count("PLACED")), note: t("Waiting for you"), icon: Inbox },
            { label: t("On the road"), value: String(count("OUT_FOR_DELIVERY")), note: t("With your driver"), icon: Truck },
            { label: t("Held for you"), value: formatRwf(total("HELD", open)), note: t("Released on delivery"), icon: ShieldCheck },
            { label: t("Paid out"), value: formatRwf(total("RELEASED")), note: t("From delivered orders"), icon: Banknote },
          ]}
        />
      </div>

      <section className="mt-16">
        <SectionTitle title={t("Orders to prepare")} note={t("Confirm, send, then type the customer's code on delivery.")} />
        <div className="mt-6 grid grid-cols-1 gap-5">
          {open.length > 0 ? (
            open.map(({ payments: [payment], ...order }) => (
              <ShopOrderCard key={order.id} order={order} paid={payment?.status === "HELD"} step={steps.get(order.id)} />
            ))
          ) : (
            <EmptyState icon={PackageCheck} title={orders.length > 0 ? t("All orders are done") : t("No orders yet")}>
              {shop.products.length > 0
                ? t("Keep this page open. New orders appear by themselves.")
                : t("Add your products below, so customers can order them.")}
            </EmptyState>
          )}
        </div>
      </section>

      <section id="products" className="mt-16">
        <ProductManager products={shop.products} />
      </section>

      {closed.length > 0 && (
        <section className="mt-16">
          <SectionTitle title={t("Past orders")} />
          <ul className={`${cardClass} mt-6 divide-y divide-fg/10`}>
            {closed.map((order) => (
              <li key={order.id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 p-5 sm:px-7">
                <div>
                  <p className="font-medium">{order.customerName}</p>
                  <p className="text-sm text-fg/65">
                    {t("Order {} · {} · {} · {}", shortRef(order.id), t.day(order.deliveryDate), t.count(order.items.reduce((sum, item) => sum + item.quantity, 0), "{} item", "{} items"), formatRwf(order.items.reduce((sum, item) => sum + item.price * item.quantity, order.deliveryFee)))}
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
