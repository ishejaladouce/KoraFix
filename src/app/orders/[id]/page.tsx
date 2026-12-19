import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, MapPin, PackageX, Phone, Store, Wallet } from "lucide-react";
import { AutoRefresh } from "@/components/auto-refresh";
import { PaymentPanel } from "@/components/payments/payment-panel";
import { TestModeNote } from "@/components/payments/test-mode-note";
import { Progress } from "@/components/progress";
import { SecretCode } from "@/components/secret-code";
import { OrderBadge, PaymentBadge } from "@/components/status-badge";
import { ButtonLink } from "@/components/ui/button";
import { Eyebrow, IconTile, Page, cardClass } from "@/components/ui/layout";
import { formatDay, formatMoment, formatPhone, formatRwf, shortRef } from "@/lib/format";
import { getOrder } from "@/lib/queries/account";
import { requireUser } from "@/lib/session";
import { METHOD_LABEL, SLOT_LABEL } from "@/lib/status";
import OrderLoading from "./loading";

export const metadata: Metadata = { title: "Track your order", robots: { index: false } };

type Props = { params: Promise<{ id: string }> };

const steps = ["PLACED", "CONFIRMED", "OUT_FOR_DELIVERY", "DELIVERED"];
const stepNames = ["Order placed", "Shop confirmed", "On the way", "Delivered"];

const headline = {
  PLACED: "Waiting for the shop",
  CONFIRMED: "Your order is being prepared",
  OUT_FOR_DELIVERY: "Your order is on the way",
  DELIVERED: "Your order has arrived",
  REJECTED: "The shop couldn't accept this order",
} as const;

export default function OrderPage({ params }: Props) {
  return (
    <Suspense fallback={<OrderLoading />}>
      <Order params={params} />
    </Suspense>
  );
}

async function Order({ params }: Props) {
  const { id } = await params;
  const user = await requireUser(`/orders/${id}`);
  const order = await getOrder(id, user);
  if (!order) notFound();

  const subtotal = order.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const payment = order.payments[0];
  const rejected = order.status === "REJECTED";
  const open = !rejected && order.status !== "DELIVERED";

  return (
    <Page className="max-w-5xl">
      {open && <AutoRefresh />}
      <Link
        href={user.role === "ADMIN" ? "/admin/orders" : "/account#orders"}
        className="inline-flex min-h-10 items-center gap-1.5 text-sm text-fg/65 transition hover:text-fg"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        {user.role === "ADMIN" ? "All orders" : "My orders"}
      </Link>

      <div className="mt-4 flex animate-rise flex-wrap items-end justify-between gap-4">
        <div>
          <Eyebrow>
            Order {shortRef(order.id)} · {formatMoment(order.createdAt)}
          </Eyebrow>
          <h1 className="mt-3 text-4xl leading-[1.08] md:text-5xl">{headline[order.status]}</h1>
        </div>
        <OrderBadge status={order.status} />
      </div>
      <TestModeNote className="mt-6" />

      <div className="mt-10 grid items-start gap-6 lg:grid-cols-[1fr_360px]">
        <div className="grid gap-6">
          {payment?.status === "PENDING" && !rejected && user.id === order.customerId && (
            <PaymentPanel
              target={{ orderId: order.id }}
              amount={payment.amount}
              payment={payment}
              heldText=""
            />
          )}

          {rejected ? (
            <div className={`${cardClass} p-6 sm:p-8`}>
              <IconTile icon={PackageX} />
              <p className="mt-4 text-lg">
                {order.shop.name} doesn&apos;t have everything you need right now.
              </p>
              <p className="mt-2 text-fg/70">
                {payment?.status === "HELD"
                  ? "KoFi will refund the money we are holding for you."
                  : payment?.status === "REFUNDED"
                    ? "Your money has been refunded."
                    : "You have not been charged."}
              </p>
              <ButtonLink href="/materials" className="mt-6">
                Order from another shop
              </ButtonLink>
            </div>
          ) : (
            <div className={`${cardClass} p-6 sm:p-8`}>
              <Progress steps={stepNames} current={steps.indexOf(order.status)} />
              {open && (
                <div className="mt-8">
                  <SecretCode label="Your delivery code" code={order.deliveryCode}>
                    Give this code to the driver only when everything has arrived. It tells KoFi to
                    pay the shop.
                  </SecretCode>
                </div>
              )}
            </div>
          )}

          <div className={`${cardClass} p-6 sm:p-8`}>
            <h2 className="text-xl">Items</h2>
            <ul className="mt-4 divide-y divide-fg/10">
              {order.items.map((item) => (
                <li key={item.id} className="flex justify-between gap-4 py-3">
                  <span>
                    <span className="block font-medium">{item.product.name}</span>
                    <span className="text-sm text-fg/65">
                      {item.quantity} × {item.product.unit}
                    </span>
                  </span>
                  <span className="shrink-0">{formatRwf(item.price * item.quantity)}</span>
                </li>
              ))}
            </ul>
            <dl className="grid gap-2 border-t border-fg/10 pt-4">
              <div className="flex justify-between text-fg/70">
                <dt>Delivery</dt>
                <dd>{formatRwf(order.deliveryFee)}</dd>
              </div>
              <div className="flex justify-between text-lg font-medium">
                <dt>Total</dt>
                <dd>{formatRwf(subtotal + order.deliveryFee)}</dd>
              </div>
            </dl>
          </div>
        </div>

        <div className={`${cardClass} divide-y divide-fg/10 px-6`}>
          <div className="flex gap-4 py-5">
            <MapPin className="mt-0.5 h-5 w-5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
            <div>
              <p className="text-sm text-fg/65">Delivery</p>
              <p className="font-medium">
                {formatDay(order.deliveryDate)}, {SLOT_LABEL[order.deliverySlot].toLowerCase()}
              </p>
              <p className="text-fg/70">{[order.address, order.area].filter(Boolean).join(", ")}</p>
            </div>
          </div>
          <div className="flex gap-4 py-5">
            <Store className="mt-0.5 h-5 w-5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
            <div>
              <p className="text-sm text-fg/65">Shop</p>
              <p className="font-medium">{order.shop.name}</p>
              <a
                href={`tel:${order.shop.phone}`}
                className="mt-1 inline-flex items-center gap-1.5 text-fg/70 underline decoration-fg/30 underline-offset-4 hover:text-fg"
              >
                <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                {formatPhone(order.shop.phone)}
              </a>
            </div>
          </div>
          {payment && (
            <div className="flex gap-4 py-5">
              <Wallet className="mt-0.5 h-5 w-5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              <div>
                <p className="text-sm text-fg/65">Payment</p>
                <p className="mb-2 font-medium">
                  {METHOD_LABEL[payment.method]}
                  {payment.phone ? ` · ${formatPhone(payment.phone)}` : ""}
                </p>
                <PaymentBadge status={payment.status} closed={rejected} />
                {payment.status === "HELD" && open && (
                  <p className="mt-2 text-sm text-fg/70">Your money is safe with KoFi until your order arrives.</p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </Page>
  );
}
