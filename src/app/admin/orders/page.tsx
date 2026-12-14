import type { Metadata } from "next";
import { StatusBadge } from "@/components/status-badge";
import { AdminPageHeader, DataTable, td } from "@/components/admin/ui";
import { getShop, orderSubtotal, orders } from "@/data/sample";
import { formatRwf } from "@/data/services";

export const metadata: Metadata = { title: "Orders" };

export default function AdminOrdersPage() {
  return (
    <>
      <AdminPageHeader title="Orders" description={`${orders.length} material orders from partner shops.`} />

      <DataTable head={["Order", "Customer", "Shop", "Delivery", "Total", "Status"]}>
        {orders.map((order) => (
          <tr key={order.id}>
            <td className={`${td} font-medium`}>{order.id.toUpperCase()}</td>
            <td className={td}>{order.customerName}</td>
            <td className={td}>{getShop(order.shopId)?.name ?? "—"}</td>
            <td className={td}>
              {order.area} · {order.deliveryDate} · {order.deliverySlot}
            </td>
            <td className={td}>{formatRwf(orderSubtotal(order) + order.deliveryFee)}</td>
            <td className={td}>
              <StatusBadge status={order.status} />
            </td>
          </tr>
        ))}
      </DataTable>
    </>
  );
}