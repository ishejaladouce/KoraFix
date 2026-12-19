import { Suspense } from "react";
import type { Metadata } from "next";
import { Users } from "lucide-react";
import {
  type AdminSearchParams,
  AdminPageHeader,
  AdminSkeleton,
  Cell,
  DataTable,
  ListToolbar,
  Row,
  readFilter,
} from "@/components/admin/ui";
import { UserButtons } from "@/components/admin/user-buttons";
import { Badge } from "@/components/status-badge";
import { getT } from "@/i18n/server";
import { formatPhone, hasRealName } from "@/lib/format";
import { listUsers } from "@/lib/queries/admin";
import { ROLE_LABEL } from "@/lib/status";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Users") };
}

const filters = [
  ...Object.entries(ROLE_LABEL).map(([value, label]) => ({ value, label })),
  { value: "SUSPENDED", label: "Suspended" },
];

export default function AdminUsersPage({ searchParams }: { searchParams: AdminSearchParams }) {
  return (
    <Suspense fallback={<AdminSkeleton />}>
      <Content searchParams={searchParams} />
    </Suspense>
  );
}

async function Content({ searchParams }: { searchParams: AdminSearchParams }) {
  const t = await getT();
  const filter = await readFilter(searchParams);
  const { rows, counts } = await listUsers(filter);

  return (
    <>
      <AdminPageHeader
        title={t("Users")}
        description={t("Everyone with an account. Suspend someone to keep them out of KoFi.")}
      />
      <ListToolbar path="/admin/users" filters={filters} counts={counts} {...filter} placeholder={t("Search users")} />
      <DataTable
        icon={Users}
        empty={rows.length === 0}
        filtered={Boolean(filter.q || filter.status)}
        emptyTitle={t("No users yet")}
        emptyText={t("People appear here as soon as they log in for the first time.")}
        head={[t("Person"), t("Type of account"), t("Joined"), t("Action")]}
      >
        {rows.map((user) => {
          const phone = formatPhone(user.phoneNumber ?? "");
          const name = hasRealName(user.name) ? user.name : phone;
          return (
            <Row key={user.id}>
              <Cell label={t("Person")} main>
                <p className="font-medium">{hasRealName(user.name) ? user.name : t("No name yet")}</p>
                <p className="text-sm text-fg/65">{phone}</p>
              </Cell>
              <Cell label={t("Type of account")}>
                <span className="flex flex-wrap justify-end gap-1.5 lg:justify-start">
                  <Badge tone={user.role === "ADMIN" ? "solid" : "soft"}>{t.say(ROLE_LABEL[user.role])}</Badge>
                  {user.suspended && <Badge tone="outline">{t("Suspended")}</Badge>}
                </span>
              </Cell>
              <Cell label={t("Joined")}>{t.moment(user.createdAt)}</Cell>
              <Cell label={t("Action")}>
                {user.locked ? (
                  <span className="text-fg/65">{t("Can't be changed")}</span>
                ) : (
                  <UserButtons id={user.id} name={name} role={user.role} suspended={user.suspended} />
                )}
              </Cell>
            </Row>
          );
        })}
      </DataTable>
    </>
  );
}
