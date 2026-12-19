import { Suspense } from "react";
import type { Metadata } from "next";
import { Store } from "lucide-react";
import { DecideButtons } from "@/components/admin/decide-buttons";
import { type AdminSearchParams, AdminPageHeader, AdminSkeleton, Cell, DataTable, ListToolbar, Row, readFilter } from "@/components/admin/ui";
import { Badge } from "@/components/status-badge";
import { formatPhone, formatRwf, plural } from "@/lib/format";
import { listShops } from "@/lib/queries/admin";
import { APPLICATION_LABEL } from "@/lib/status";

export const metadata: Metadata = { title: "Shops" };

const filters = Object.entries(APPLICATION_LABEL).map(([value, label]) => ({ value, label }));

export default function AdminShopsPage({ searchParams }: { searchParams: AdminSearchParams }) {
  return (
    <Suspense fallback={<AdminSkeleton />}>
      <Content searchParams={searchParams} />
    </Suspense>
  );
}

async function Content({ searchParams }: { searchParams: AdminSearchParams }) {
  const filter = await readFilter(searchParams);
  const { rows, counts } = await listShops(filter);

  return (
    <>
      <AdminPageHeader title="Shops" description="Partner hardware shops. Approving opens their shop portal." />
      <ListToolbar path="/admin/shops" filters={filters} counts={counts} {...filter} placeholder="Search shops" />
      <DataTable icon={Store} empty={rows.length === 0} filtered={Boolean(filter.q || filter.status)} emptyTitle="No shops yet" emptyText="Share the “Partner shops” page. New applications appear here for you to check." head={["Shop", "Location", "Delivers to", "Delivery", "Activity", "Status"]}>
        {rows.map((shop) => (
          <Row key={shop.id}>
            <Cell label="Shop" main>
              <p className="font-medium">{shop.name}</p>
              <p className="text-sm text-fg/65">
                {shop.ownerName && `${shop.ownerName} · `}
                {formatPhone(shop.phone)}
              </p>
            </Cell>
            <Cell label="Location">
              <p>{shop.location}</p>
              {shop.address && <p className="text-fg/65">{shop.address}</p>}
            </Cell>
            <Cell label="Delivers to">{shop.deliversTo.join(", ")}</Cell>
            <Cell label="Delivery">
              <p>{formatRwf(shop.deliveryFee)}</p>
              <p className="text-fg/65">{shop.deliveryTime}</p>
            </Cell>
            <Cell label="Activity">
              <p>{plural(shop._count.products, "product")}</p>
              <p className="text-fg/65">{plural(shop._count.orders, "order")}</p>
            </Cell>
            <Cell label="Status">
              {shop.status === "APPROVED" ? (
                <Badge tone="solid">Approved</Badge>
              ) : (
                <DecideButtons kind="shop" id={shop.id} name={shop.name} rejected={shop.status === "REJECTED"} />
              )}
            </Cell>
          </Row>
        ))}
      </DataTable>
    </>
  );
}
