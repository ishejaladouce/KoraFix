import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Store } from "lucide-react";
import { ShopOrderCard } from "@/components/shop-order-card";
import { StockList } from "@/components/stock-list";
import { formatRwf } from "@/data/services";
import { CURRENT_SHOP_ID, getShop, orders, payments, products } from "@/data/sample";
import type { OrderStatus } from "@/lib/types";

export const metadata: Metadata = {
  title: "Shop portal — KoFi",
};

const statusOrder: OrderStatus[] = ["placed", "confirmed", "out_for_delivery", "delivered", "rejected"];

export default function ShopPage() {
  const shop = getShop(CURRENT_SHOP_ID);

  if (!shop) {
    notFound();
  }

  const shopOrders = orders
    .filter((order) => order.shopId === shop.id)
    .sort((a, b) => statusOrder.indexOf(a.status) - statusOrder.indexOf(b.status));
  const orderIds = shopOrders.map((order) => order.id);
  const shopPayments = payments.filter(
    (payment) => payment.kind === "materials" && orderIds.includes(payment.refId),
  );
  const paidOut = shopPayments.filter((p) => p.status === "released").reduce((sum, p) => sum + p.amount, 0);
  const waiting = shopPayments.filter((p) => p.status === "held").reduce((sum, p) => sum + p.amount, 0);
  const newOrders = shopOrders.filter((order) => order.status === "placed").length;
  const shopProducts = products.filter((product) => product.shopId === shop.id);

  const stats = [
    { label: "New orders", value: String(newOrders), note: "Confirm them quickly" },
    { label: "Waiting", value: formatRwf(waiting), note: "Paid after delivery" },
    { label: "Paid out", value: formatRwf(paidOut), note: "Sent to your MoMo" },
  ];

  return (
    <main className="mx-auto max-w-5xl px-5 py-14 sm:px-8 md:py-20">
      <p className="text-xs font-medium uppercase tracking-[0.2em] text-taupe">Shop portal</p>
      <h1 className="mt-4 text-5xl leading-[1.05]">{shop.name}</h1>
      <p className="mt-4 flex flex-wrap items-center gap-2 text-sm text-ink/60">
        <Store size={14} strokeWidth={1.5} />
        {shop.location} · {shop.deliveryTime} delivery · {formatRwf(shop.deliveryFee)}
      </p>
      <p className="mt-1 text-sm text-ink/60">Delivers to {shop.deliversTo.join(", ")}</p>

      <div className="mt-10 grid gap-4 sm:grid-cols-3">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-2xl bg-white/60 p-6">
            <p className="text-xs text-ink/50">{stat.label}</p>
            <p className="mt-2 font-serif text-3xl">{stat.value}</p>
            <p className="mt-1 text-xs text-ink/50">{stat.note}</p>
          </div>
        ))}
      </div>

      <section className="mt-16">
        <h2 className="text-3xl">Orders</h2>
        {shopOrders.length === 0 ? (
          <p className="mt-4 text-sm text-ink/50">No orders yet.</p>
        ) : (
          <div className="mt-6 space-y-4">
            {shopOrders.map((order) => (
              <ShopOrderCard key={order.id} order={order} />
            ))}
          </div>
        )}
      </section>

      <section className="mt-16">
        <h2 className="text-3xl">Products and stock</h2>
        <p className="mt-2 text-sm text-ink/60">Customers can only order items that are in stock.</p>
        <StockList products={shopProducts} />
      </section>

      <p className="mt-16 text-center text-xs text-ink/50">
        Prefer WhatsApp? You get every order there too, and can reply to confirm.
      </p>
    </main>
  );
}