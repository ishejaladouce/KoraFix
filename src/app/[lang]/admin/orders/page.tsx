import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Package } from "lucide-react";
import { type AdminSearchParams, AdminPageHeader, AdminSkeleton, Cell, DataTable, ListToolbar, Row, readFilter } from "@/components/admin/ui";
import { OrderBadge } from "@/components/status-badge";
import { formatRwf, shortRef } from "@/lib/format";
import { listOrders } from "@/lib/queries/admin";
import { ORDER_LABEL, SLOT_LABEL } from "@/lib/status";
import { getT } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Orders") };
}

const filters = Object.entries(ORDER_LABEL).map(([value, label]) => ({ value, label }));

export default function AdminOrdersPage({ searchParams }: { searchParams: AdminSearchParams }) {
  return (
    <Suspense fallback={<AdminSkeleton />}>
      <Content searchParams={searchParams} />
    </Suspense>
  );
}

async function Content({ searchParams }: { searchParams: AdminSearchParams }) {
  const t = await getT();
  const filter = await readFilter(searchParams);
  const { rows, counts } = await listOrders(filter);

  return (
    <>
      <AdminPageHeader title={t("Orders")} description={t("Materials that customers order from partner shops.")} />
      <ListToolbar path="/admin/orders" filters={filters} counts={counts} {...filter} placeholder={t("Search orders")} />
      <DataTable icon={Package} empty={rows.length === 0} filtered={Boolean(filter.q || filter.status)} emptyTitle={t("No orders yet")} emptyText={t("When a customer orders materials, you can follow it here.")} head={[t("Order"), t("Customer"), t("Shop"), t("Delivery"), t("Total"), t("Status")]}>
        {rows.map((order) => (
          <Row key={order.id}>
            <Cell label={t("Order")} main>
              <Link
                href={`/orders/${order.id}`}
                className="font-medium underline decoration-fg/30 underline-offset-4 hover:decoration-fg"
              >
                {shortRef(order.id)}
              </Link>
              <p className="text-sm text-fg/65">
                {t.count(order.items.reduce((sum, item) => sum + item.quantity, 0), "{} item", "{} items")}
              </p>
            </Cell>
            <Cell label={t("Customer")}>{order.customerName}</Cell>
            <Cell label={t("Shop")}>{order.shop.name}</Cell>
            <Cell label={t("Delivery")}>
              <p>
                {t.day(order.deliveryDate)}, {t.say(SLOT_LABEL[order.deliverySlot]).toLowerCase()}
              </p>
              <p className="text-fg/65">{order.area}</p>
            </Cell>
            <Cell label={t("Total")}>
              {formatRwf(order.items.reduce((sum, item) => sum + item.price * item.quantity, order.deliveryFee))}
            </Cell>
            <Cell label={t("Status")}>
              <OrderBadge status={order.status} />
            </Cell>
          </Row>
        ))}
      </DataTable>
    </>
  );
}
