import type { LucideIcon } from "lucide-react";

export const container = "mx-auto w-full max-w-6xl px-5 sm:px-8";
export const cardClass = "rounded-3xl border border-ink/10 bg-white";

/** Standard page frame: same width and spacing everywhere */
export function Page({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <main className={`${container} pt-10 pb-24 md:pt-16 md:pb-32 ${className}`}>{children}</main>;
}

export function Eyebrow({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <p className={`text-xs font-medium tracking-[0.18em] text-taupe uppercase ${className}`}>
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
    <div className="flex animate-rise flex-wrap items-end justify-between gap-x-10 gap-y-6">
      <div className="max-w-2xl">
        <Eyebrow>{eyebrow}</Eyebrow>
        <h1 className="mt-3 text-4xl leading-[1.08] md:text-5xl">{title}</h1>
        {children && <div className="mt-4 text-lg leading-relaxed text-ink/70">{children}</div>}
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
    <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
      <div>
        <h2 id={id} className="text-2xl md:text-3xl">
          {title}
        </h2>
        {note && <p className="mt-1.5 text-ink/60">{note}</p>}
      </div>
      {action}
    </div>
  );
}

export function IconTile({ icon: Icon, className = "bg-beige" }: { icon: LucideIcon; className?: string }) {
  return (
    <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${className}`}>
      <Icon className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
    </span>
  );
}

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
    <div className="flex flex-col items-center rounded-3xl bg-cream px-6 py-12 text-center">
      <IconTile icon={icon} className="bg-white" />
      <h3 className="mt-5 text-xl">{title}</h3>
      <p className="mt-2 max-w-sm text-ink/70">{children}</p>
      {action && <div className="mt-6 flex flex-wrap justify-center gap-3">{action}</div>}
    </div>
  );
}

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
          className={`flex flex-col rounded-3xl p-5 sm:p-6 ${
            index === 0 ? "on-dark bg-ink text-white" : "border border-ink/10 bg-white"
          }`}
        >
          <dt
            className={`flex items-center justify-between gap-2 text-sm ${
              index === 0 ? "text-white/75" : "text-ink/65"
            }`}
          >
            {label}
            <Icon className="hidden h-4 w-4 shrink-0 sm:block" strokeWidth={1.75} aria-hidden="true" />
          </dt>
          <dd className="mt-3 font-heading text-[1.35rem] leading-tight font-semibold tracking-tight tabular-nums sm:text-2xl xl:text-[1.75rem]">
            {value.replace("\u00a0", " ")}
          </dd>
          <dd className={`mt-1.5 text-xs sm:text-sm ${index === 0 ? "text-white/70" : "text-ink/60"}`}>
            {note}
          </dd>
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
        dark ? "bg-ink text-white" : "bg-beige text-ink"
      }`}
    >
      {initials}
    </span>
  );
}

export function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded-3xl bg-cream ${className}`} />;
}

/** Shown while a dashboard loads */
export function DashboardSkeleton() {
  return (
    <div role="status" aria-label="Loading">
      <Skeleton className="h-3 w-28 rounded-full" />
      <Skeleton className="mt-5 h-12 w-72 max-w-full" />
      <Skeleton className="mt-4 h-5 w-80 max-w-full rounded-full" />
      <div className="mt-10 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {[0, 1, 2, 3].map((item) => (
          <Skeleton key={item} className="h-36" />
        ))}
      </div>
      <Skeleton className="mt-14 h-8 w-48" />
      <Skeleton className="mt-6 h-56" />
      <Skeleton className="mt-4 h-56" />
    </div>
  );
}
