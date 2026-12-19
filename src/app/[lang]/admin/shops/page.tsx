import { Suspense } from "react";
import type { Metadata } from "next";
import { Store } from "lucide-react";
import { DecideButtons } from "@/components/admin/decide-buttons";
import { type AdminSearchParams, AdminPageHeader, AdminSkeleton, Cell, DataTable, ListToolbar, Row, readFilter } from "@/components/admin/ui";
import { Badge } from "@/components/status-badge";
import { formatPhone, formatRwf } from "@/lib/format";
import { listShops } from "@/lib/queries/admin";
import { APPLICATION_LABEL } from "@/lib/status";
import { getT } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Shops") };
}

const filters = Object.entries(APPLICATION_LABEL).map(([value, label]) => ({ value, label }));

export default function AdminShopsPage({ searchParams }: { searchParams: AdminSearchParams }) {
  return (
    <Suspense fallback={<AdminSkeleton />}>
      <Content searchParams={searchParams} />
    </Suspense>
  );
}

async function Content({ searchParams }: { searchParams: AdminSearchParams }) {
  const t = await getT();
  const filter = await readFilter(searchParams);
  const { rows, counts } = await listShops(filter);

  return (
    <>
      <AdminPageHeader title={t("Shops")} description={t("Partner hardware shops. Approving opens their shop portal.")} />
      <ListToolbar path="/admin/shops" filters={filters} counts={counts} {...filter} placeholder={t("Search shops")} />
      <DataTable icon={Store} empty={rows.length === 0} filtered={Boolean(filter.q || filter.status)} emptyTitle={t("No shops yet")} emptyText={t("Share the “Partner shops” page. New applications appear here for you to check.")} head={[t("Shop"), t("Location"), t("Delivers to"), t("Delivery"), t("Activity"), t("Status")]}>
        {rows.map((shop) => (
          <Row key={shop.id}>
            <Cell label={t("Shop")} main>
              <p className="font-medium">{shop.name}</p>
              <p className="text-sm text-fg/65">
                {shop.ownerName && `${shop.ownerName} · `}
                {formatPhone(shop.phone)}
              </p>
            </Cell>
            <Cell label={t("Location")}>
              <p>{shop.location}</p>
              {shop.address && <p className="text-fg/65">{shop.address}</p>}
            </Cell>
            <Cell label={t("Delivers to")}>{shop.deliversTo.join(", ")}</Cell>
            <Cell label={t("Delivery")}>
              <p>{formatRwf(shop.deliveryFee)}</p>
              <p className="text-fg/65">{t.say(shop.deliveryTime)}</p>
            </Cell>
            <Cell label={t("Activity")}>
              <p>{t.count(shop._count.products, "{} product", "{} products")}</p>
              <p className="text-fg/65">{t.count(shop._count.orders, "{} order", "{} orders")}</p>
            </Cell>
            <Cell label={t("Status")}>
              {shop.status === "APPROVED" ? (
                <Badge tone="solid">{t("Approved")}</Badge>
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
