import Form from "next/form";
import Link from "next/link";
import { ArrowUpRight, type LucideIcon, Search } from "lucide-react";
import { chipClass } from "@/components/ui/classes";
import { EmptyState, Skeleton, cardClass } from "@/components/ui/layout";
import { getT } from "@/i18n/server";

export function AdminPageHeader({ title, description }: { title: string; description: React.ReactNode }) {
  return (
    <div className="animate-rise">
      <h1 className="text-3xl md:text-4xl">{title}</h1>
      <p className="mt-3 text-fg/65">{description}</p>
    </div>
  );
}

export async function Card({
  title,
  note,
  className = "",
  href,
  children,
}: {
  title: string;
  note?: string;
  className?: string;
  href?: string;
  children: React.ReactNode;
}) {
  const t = await getT();
  return (
    <section className={`${cardClass} min-w-0 p-5 sm:p-7 ${className}`}>
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-lg">{title}</h2>
          {note && <p className="mt-0.5 text-sm text-fg/65">{note}</p>}
        </div>
        {href && (
          <Link
            href={href}
            className="inline-flex shrink-0 items-center gap-1 text-sm font-medium text-fg/70 transition hover:text-fg"
          >
            {t("See all")}
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        )}
      </div>
      <div className="mt-5">{children}</div>
    </section>
  );
}

export type Filter = { value: string; label: string };
export type AdminSearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

/** Reads ?status= and ?q= from the link */
export async function readFilter(searchParams: AdminSearchParams) {
  const { status, q } = await searchParams;
  return {
    status: typeof status === "string" ? status : "",
    q: typeof q === "string" ? q.trim().slice(0, 60) : "",
  };
}

/** Status chips with counts, and a search box */
export async function ListToolbar({
  path,
  filters,
  counts,
  status,
  q,
  placeholder,
}: {
  path: string;
  filters: Filter[];
  counts: Record<string, number>;
  status: string;
  q: string;
  placeholder: string;
}) {
  const t = await getT();
  const all = Object.values(counts).reduce((sum, count) => sum + count, 0);
  const link = (value: string) => {
    const params = new URLSearchParams();
    if (value) params.set("status", value);
    if (q) params.set("q", q);
    return params.size ? `${path}?${params}` : path;
  };

  return (
    <div className="mt-8 flex flex-col-reverse gap-4 xl:flex-row xl:items-center xl:justify-between">
      <nav
        aria-label={t("Filter by status")}
        className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0"
      >
        {[{ value: "", label: t("All") }, ...filters].map((item) => {
          const active = status === item.value;
          return (
            <Link
              key={item.label}
              href={link(item.value)}
              scroll={false}
              aria-current={active ? "true" : undefined}
              className={chipClass(active)}
            >
              {t.say(item.label)}
              <span className={`ml-2 tabular-nums ${active ? "text-bg/75" : "text-fg/60"}`}>
                {item.value ? (counts[item.value] ?? 0) : all}
              </span>
            </Link>
          );
        })}
      </nav>
      <Form
        action={path}
        role="search"
        className="flex h-11 w-full items-center rounded-full border border-fg/20 bg-surface pl-4 transition focus-within:border-fg focus-within:ring-4 focus-within:ring-fg/15 xl:w-72"
      >
        {status && <input type="hidden" name="status" value={status} />}
        <Search className="h-4 w-4 shrink-0 text-fg/60" aria-hidden="true" />
        <input
          key={q}
          type="search"
          name="q"
          defaultValue={q}
          aria-label={placeholder}
          placeholder={placeholder}
          className="h-full min-w-0 flex-1 rounded-full bg-transparent px-3 text-base placeholder:text-fg/55 sm:text-sm"
        />
      </Form>
    </div>
  );
}

/** A table on laptops, a list of cards on phones */
export async function DataTable({
  head,
  empty,
  filtered,
  emptyTitle,
  emptyText,
  icon,
  children,
}: {
  head: string[];
  empty: boolean;
  filtered: boolean;
  emptyTitle: string;
  emptyText: string;
  icon: LucideIcon;
  children: React.ReactNode;
}) {
  const t = await getT();
  if (empty) {
    return (
      <div className="mt-5">
        <EmptyState icon={icon} title={filtered ? t("Nothing matches") : emptyTitle}>
          {filtered ? t("Try another filter or search.") : emptyText}
        </EmptyState>
      </div>
    );
  }
  return (
    <div className={`${cardClass} mt-5 overflow-hidden`}>
      <table className="w-full max-lg:block">
        <thead className="border-b border-fg/10 max-lg:sr-only">
          <tr>
            {head.map((title) => (
              <th
                key={title}
                scope="col"
                className="px-4 py-3.5 text-left text-xs font-medium tracking-[0.12em] text-muted uppercase first:pl-7 last:pr-7"
              >
                {title}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-fg/10 max-lg:block">{children}</tbody>
      </table>
    </div>
  );
}

export function Row({ children }: { children: React.ReactNode }) {
  return <tr className="transition hover:bg-faint/60 max-lg:grid max-lg:gap-2.5 max-lg:p-5">{children}</tr>;
}

export function Cell({ label, children, main }: { label: string; children: React.ReactNode; main?: boolean }) {
  return (
    <td
      className={`text-sm lg:px-4 lg:py-4 lg:align-top lg:first:pl-7 lg:last:pr-7 max-lg:flex ${
        main ? "max-lg:text-base" : "max-lg:items-start max-lg:justify-between max-lg:gap-6"
      }`}
    >
      {!main && (
        <span aria-hidden="true" className="shrink-0 text-fg/65 lg:hidden">
          {label}
        </span>
      )}
      <div className={main ? "" : "max-lg:text-right"}>{children}</div>
    </td>
  );
}

export async function AdminSkeleton() {
  const t = await getT();
  return (
    <div role="status" aria-label={t("Loading")}>
      <Skeleton className="h-10 w-52" />
      <Skeleton className="mt-3 h-5 w-80 max-w-full rounded-full" />
      <Skeleton className="mt-8 h-11 w-full max-w-xl rounded-full" />
      <Skeleton className="mt-5 h-96" />
    </div>
  );
}
