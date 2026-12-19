import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Package } from "lucide-react";
import { type AdminSearchParams, AdminPageHeader, AdminSkeleton, Cell, DataTable, ListToolbar, Row, readFilter } from "@/components/admin/ui";
import { OrderBadge } from "@/components/status-badge";
import { formatDay, formatRwf, plural, shortRef } from "@/lib/format";
import { listOrders } from "@/lib/queries/admin";
import { ORDER_LABEL, SLOT_LABEL } from "@/lib/status";

export const metadata: Metadata = { title: "Orders" };

const filters = Object.entries(ORDER_LABEL).map(([value, label]) => ({ value, label }));

export default function AdminOrdersPage({ searchParams }: { searchParams: AdminSearchParams }) {
  return (
    <Suspense fallback={<AdminSkeleton />}>
      <Content searchParams={searchParams} />
    </Suspense>
  );
}

async function Content({ searchParams }: { searchParams: AdminSearchParams }) {
  const filter = await readFilter(searchParams);
  const { rows, counts } = await listOrders(filter);

  return (
    <>
      <AdminPageHeader title="Orders" description="Materials that customers order from partner shops." />
      <ListToolbar path="/admin/orders" filters={filters} counts={counts} {...filter} placeholder="Search orders" />
      <DataTable icon={Package} empty={rows.length === 0} filtered={Boolean(filter.q || filter.status)} emptyTitle="No orders yet" emptyText="When a customer orders materials, you can follow it here." head={["Order", "Customer", "Shop", "Delivery", "Total", "Status"]}>
        {rows.map((order) => (
          <Row key={order.id}>
            <Cell label="Order" main>
              <Link
                href={`/orders/${order.id}`}
                className="font-medium underline decoration-fg/30 underline-offset-4 hover:decoration-fg"
              >
                {shortRef(order.id)}
              </Link>
              <p className="text-sm text-fg/65">
                {plural(order.items.reduce((sum, item) => sum + item.quantity, 0), "item")}
              </p>
            </Cell>
            <Cell label="Customer">{order.customerName}</Cell>
            <Cell label="Shop">{order.shop.name}</Cell>
            <Cell label="Delivery">
              <p>
                {formatDay(order.deliveryDate)}, {SLOT_LABEL[order.deliverySlot].toLowerCase()}
              </p>
              <p className="text-fg/65">{order.area}</p>
            </Cell>
            <Cell label="Total">
              {formatRwf(order.items.reduce((sum, item) => sum + item.price * item.quantity, order.deliveryFee))}
            </Cell>
            <Cell label="Status">
              <OrderBadge status={order.status} />
            </Cell>
          </Row>
        ))}
      </DataTable>
    </>
  );
}
