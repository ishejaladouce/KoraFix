export const th =
  "px-4 py-3 text-left text-[11px] font-medium uppercase tracking-[0.15em] text-ink/50";
export const td = "px-4 py-3.5 align-top text-sm";
export const smallButton = "rounded-full px-3 py-1.5 text-xs transition-colors";

export function AdminPageHeader({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="border-b border-ink/10 pb-6">
      <h1 className="text-4xl leading-tight">{title}</h1>
      <p className="mt-2 text-sm text-ink/60">{description}</p>
    </div>
  );
}

export function StatCard({ label, value, note }: { label: string; value: string; note: string }) {
  return (
    <div className="rounded-2xl bg-white/70 p-6">
      <p className="text-xs uppercase tracking-[0.15em] text-ink/50">{label}</p>
      <p className="mt-3 font-serif text-3xl">{value}</p>
      <p className="mt-1 text-xs text-ink/50">{note}</p>
    </div>
  );
}

export function Card({
  title,
  note,
  className = "",
  children,
}: {
  title: string;
  note?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section className={`rounded-2xl bg-white/70 p-6 ${className}`}>
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="text-xl">{title}</h2>
        {note && <span className="text-xs text-ink/50">{note}</span>}
      </div>
      <div className="mt-6">{children}</div>
    </section>
  );
}

export function DataTable({ head, children }: { head: string[]; children: React.ReactNode }) {
  return (
    <div className="mt-8 overflow-x-auto rounded-2xl bg-white/70">
      <table className="w-full min-w-[680px]">
        <thead className="border-b border-ink/10">
          <tr>
            {head.map((title) => (
              <th key={title} className={th}>
                {title}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-ink/10">{children}</tbody>
      </table>
    </div>
  );
}