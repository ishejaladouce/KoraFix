import type { LucideIcon } from "lucide-react";

export const container = "mx-auto w-full max-w-7xl px-5 sm:px-8";
export const cardClass = "rounded-3xl border border-fg/10 bg-surface shadow-card";

/** The KoFi dot pattern. The parent must be "relative isolate". */
export const Dots = ({ className = "" }: { className?: string }) => (
  <div aria-hidden="true" className={`dots -z-10 ${className}`} />
);

/** Standard page frame: same width, spacing and dotted top everywhere */
export function Page({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <main className="relative isolate overflow-x-clip">
      <Dots className="bottom-auto h-[38rem]" />
      <div className={`${container} pt-12 pb-24 md:pt-20 md:pb-36 ${className}`}>{children}</div>
    </main>
  );
}

export function Eyebrow({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <p className={`text-xs font-medium tracking-[0.22em] text-muted uppercase ${className}`}>{children}</p>
  );
}

/** "01 — What we fix", above the big headings */
export function NumberedLabel({ number, children }: { number: string; children: React.ReactNode }) {
  return (
    <p className="flex items-center gap-4 text-xs font-medium tracking-[0.22em] text-muted uppercase">
      <span className="text-fg tabular-nums">{number}</span>
      <span aria-hidden="true" className="h-px w-10 bg-fg/30" />
      {children}
    </p>
  );
}

export function PageHeader({
  eyebrow,
  title,
  children,
  action,
}: {
  eyebrow: string;
  title: React.ReactNode;
  children?: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex animate-rise flex-wrap items-end justify-between gap-x-10 gap-y-8">
      <div className="max-w-3xl min-w-0">
        <Eyebrow>{eyebrow}</Eyebrow>
        <h1 className="mt-5 text-[2.6rem] leading-[1.04] wrap-break-word sm:text-6xl lg:text-7xl">{title}</h1>
        {children && <div className="mt-6 max-w-xl text-lg leading-relaxed text-fg/70">{children}</div>}
      </div>
      {action}
    </div>
  );
}

export function SectionTitle({
  title,
  note,
  action,
  id,
}: {
  title: string;
  note?: React.ReactNode;
  action?: React.ReactNode;
  id?: string;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3 border-t border-fg/15 pt-6">
      <div>
        <h2 id={id} className="text-2xl md:text-3xl">
          {title}
        </h2>
        {note && <p className="mt-1.5 text-fg/65">{note}</p>}
      </div>
      {action}
    </div>
  );
}

export function IconTile({ icon: Icon, className = "" }: { icon: LucideIcon; className?: string }) {
  return (
    <span
      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-fg/20 ${className}`}
    >
      <Icon className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
    </span>
  );
}

/** Nothing here yet: a friendly message and the next step */
export function EmptyState({
  icon,
  title,
  children,
  action,
}: {
  icon: LucideIcon;
  title: string;
  children: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <div className="relative isolate flex flex-col items-center overflow-hidden rounded-3xl border border-fg/10 bg-surface px-6 py-16 shadow-card text-center">
      <Dots />
      <span className="rounded-full border border-fg/10 p-2.5">
        <IconTile icon={icon} className="h-14 w-14 bg-surface" />
      </span>
      <h3 className="mt-6 text-2xl">{title}</h3>
      <p className="mt-2.5 max-w-sm leading-relaxed text-fg/70">{children}</p>
      {action && <div className="mt-7 flex flex-wrap justify-center gap-3">{action}</div>}
    </div>
  );
}

/** The first number is the most important one, so it is shown inverted */
export function StatGrid({
  stats,
}: {
  stats: { label: string; value: string; note: string; icon: LucideIcon }[];
}) {
  return (
    <dl className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      {stats.map(({ label, value, note, icon: Icon }, index) => (
        <div
          key={label}
          className={`flex flex-col rounded-3xl border p-5 transition duration-300 sm:p-6 ${
            index === 0 ? "border-fg bg-fg text-bg" : "border-fg/10 bg-surface shadow-card hover:border-fg/30"
          }`}
        >
          <dt
            className={`flex items-center justify-between gap-2 text-sm ${
              index === 0 ? "text-bg/75" : "text-fg/65"
            }`}
          >
            {label}
            <Icon className="hidden h-4 w-4 shrink-0 sm:block" strokeWidth={1.5} aria-hidden="true" />
          </dt>
          <dd className="mt-8 font-heading text-[1.4rem] leading-tight font-medium tracking-tight tabular-nums sm:text-[1.65rem]">
            {value.replace("\u00a0", " ")}
          </dd>
          <dd className={`mt-1.5 text-xs sm:text-sm ${index === 0 ? "text-bg/75" : "text-fg/65"}`}>{note}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Avatar({ initials, dark = false }: { initials: string; dark?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sm font-medium ${
        dark ? "bg-fg text-bg" : "border border-fg/15 bg-soft text-fg"
      }`}
    >
      {initials}
    </span>
  );
}

export function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded-3xl bg-faint ${className}`} />;
}

/** Shown while a dashboard loads */
export function DashboardSkeleton() {
  return (
    <div aria-busy="true">
      <Skeleton className="h-3 w-28 rounded-full" />
      <Skeleton className="mt-6 h-16 w-96 max-w-full" />
      <Skeleton className="mt-5 h-5 w-80 max-w-full rounded-full" />
      <div className="mt-12 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {[0, 1, 2, 3].map((item) => (
          <Skeleton key={item} className="h-40" />
        ))}
      </div>
      <Skeleton className="mt-16 h-8 w-48" />
      <Skeleton className="mt-6 h-56" />
      <Skeleton className="mt-4 h-56" />
    </div>
  );
}
