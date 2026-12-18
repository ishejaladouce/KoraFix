import { Check } from "lucide-react";

export const panelClass = "h-fit rounded-3xl border border-ink/10 bg-white p-6 shadow-soft sm:p-8";

/** Shown in place of a form after it was sent */
export function SuccessPanel({
  title,
  children,
  actions,
}: {
  title: string;
  children: React.ReactNode;
  actions: React.ReactNode;
}) {
  return (
    <div role="status" className={`${panelClass} animate-rise text-center`}>
      <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-ink text-white ring-8 ring-beige">
        <Check className="h-7 w-7" aria-hidden="true" />
      </span>
      <h2 className="mt-7 text-2xl">{title}</h2>
      <div className="mx-auto mt-3 max-w-sm leading-relaxed text-ink/75">{children}</div>
      <div className="mt-7 grid gap-3">{actions}</div>
    </div>
  );
}
