import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Check } from "lucide-react";
import { formatRwf } from "@/data/services";
import { getProduct, getShop, orderSubtotal, orders } from "@/data/sample";
import type { OrderStatus } from "@/lib/types";

const steps: { status: OrderStatus; label: string }[] = [
  { status: "placed", label: "Order placed" },
  { status: "confirmed", label: "Shop confirmed" },
  { status: "out_for_delivery", label: "Out for delivery" },
  { status: "delivered", label: "Delivered" },
];

type Props = {
  params: Promise<{ id: string }>;
};

export const metadata: Metadata = {
  title: "Track your order — KoFi",
};

export function generateStaticParams() {
  return orders.map((order) => ({ id: order.id }));
}

export default async function OrderPage({ params }: Props) {
  const { id } = await params;
  const order = orders.find((item) => item.id === id);

  if (!order) {
    notFound();
  }

  const shop = getShop(order.shopId);
  const current = steps.findIndex((step) => step.status === order.status);
  const subtotal = orderSubtotal(order);

  return (
    <main className="mx-auto max-w-3xl px-5 py-14 sm:px-8 md:py-20">
      <p className="text-xs font-medium uppercase tracking-[0.2em] text-taupe">
        Order {order.id.toUpperCase()}
      </p>
      <h1 className="mt-4 text-5xl leading-[1.05]">Track your materials</h1>
      <p className="mt-4 text-ink/60">
        {shop?.name} · {order.deliveryDate} ({order.deliverySlot.toLowerCase()}) · {order.area}
      </p>

      {order.status === "rejected" ? (
        <p className="mt-10 rounded-2xl bg-white/60 p-6 text-sm text-red-700">
          The shop could not complete this order. Your money will be refunded.
        </p>
      ) : (
        <ol className="mt-10">
          {steps.map((step, index) => {
            const done = index <= current;
            return (
              <li key={step.status} className="flex gap-4">
                <div className="flex flex-col items-center">
                  <span
                    className={`flex h-8 w-8 items-center justify-center rounded-full ${
                      done ? "bg-ink text-cream" : "border border-ink/20 text-ink/30"
                    }`}
                  >
                    {done ? <Check size={14} strokeWidth={1.5} /> : <span className="text-xs">{index + 1}</span>}
                  </span>
                  {index < steps.length - 1 && (
                    <span className={`h-10 w-px ${index < current ? "bg-ink" : "bg-ink/15"}`} />
                  )}
                </div>
                <p className={`pt-1.5 text-sm ${done ? "font-medium" : "text-ink/40"}`}>{step.label}</p>
              </li>
            );
          })}
        </ol>
      )}

      {order.status !== "delivered" && order.status !== "rejected" && (
        <div className="mt-10 rounded-2xl bg-white/60 p-6 text-center">
          <p className="text-xs text-ink/50">Your delivery code</p>
          <p className="mt-1 font-serif text-4xl tracking-[0.3em]">{order.deliveryCode}</p>
          <p className="mt-2 text-xs text-ink/50">
            Give it to the driver only when everything has arrived.
          </p>
        </div>
      )}

      <div className="mt-10 rounded-2xl bg-white/60 p-6">
        <h2 className="text-2xl">Items</h2>
        <ul className="mt-4 space-y-3 text-sm">
          {order.items.map((item) => {
            const product = getProduct(item.productId);
            return (
              <li key={item.productId} className="flex justify-between gap-4">
                <span className="text-ink/70">
                  {product?.name} × {item.quantity}
                </span>
                <span>{formatRwf((product?.price ?? 0) * item.quantity)}</span>
              </li>
            );
          })}
        </ul>
        <dl className="mt-4 space-y-2 border-t border-ink/10 pt-4 text-sm">
          <div className="flex justify-between">
            <dt className="text-ink/60">Delivery</dt>
            <dd>{formatRwf(order.deliveryFee)}</dd>
          </div>
          <div className="flex justify-between font-medium">
            <dt>Total</dt>
            <dd>{formatRwf(subtotal + order.deliveryFee)}</dd>
          </div>
        </dl>
      </div>
    </main>
  );
}