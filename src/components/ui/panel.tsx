import { Check } from "lucide-react";
import { Dots } from "@/components/ui/layout";

export const panelClass = "h-fit rounded-3xl border border-fg/12 bg-surface p-6 shadow-soft sm:p-9";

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
    <div role="status" className={`${panelClass} relative isolate animate-rise overflow-hidden text-center`}>
      <Dots />
      <span className="mx-auto mt-4 flex h-16 w-16 items-center justify-center rounded-full bg-fg text-bg ring-8 ring-fg/10">
        <Check className="h-7 w-7" aria-hidden="true" />
      </span>
      <h2 className="mt-6 text-2xl">{title}</h2>
      <div className="mx-auto mt-3 max-w-sm leading-relaxed text-fg/75">{children}</div>
      <div className="mt-8 grid gap-3">{actions}</div>
    </div>
  );
}
