import type { Metadata } from "next";
import { AdminPageHeader, DataTable, td } from "@/components/admin/ui";
import { shops } from "@/data/sample";
import { formatRwf } from "@/data/services";

export const metadata: Metadata = { title: "Shops" };

export default function AdminShopsPage() {
  return (
    <>
      <AdminPageHeader title="Shops" description={`${shops.length} partner shops and where they deliver.`} />

      <DataTable head={["Shop", "Location", "Delivers to", "Delivery", "Status"]}>
        {shops.map((shop) => (
          <tr key={shop.id}>
            <td className={td}>
              <p className="font-medium">{shop.name}</p>
              <p className="text-xs text-ink/50">{shop.phone}</p>
            </td>
            <td className={td}>{shop.location}</td>
            <td className={td}>{shop.deliversTo.join(", ")}</td>
            <td className={td}>
              {formatRwf(shop.deliveryFee)} · {shop.deliveryTime}
            </td>
            <td className={`${td} text-xs`}>{shop.verified ? "Verified" : "Pending"}</td>
          </tr>
        ))}
      </DataTable>
    </>
  );
}