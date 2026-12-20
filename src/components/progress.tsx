import { Check } from "lucide-react";
import { getT } from "@/i18n/server";

/** Horizontal steps, like "Requested — Confirmed — In progress — Done" */
export async function Progress({ steps, current }: { steps: string[]; current: number }) {
  const t = await getT();
  return (
    <ol className="grid" style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }}>
      {steps.map((step, index) => {
        const done = index <= current;
        return (
          <li key={step} aria-current={index === current ? "step" : undefined} className="relative pr-2">
            {index < steps.length - 1 && (
              <span
                aria-hidden="true"
                className={`absolute top-[0.6875rem] right-0 left-6 h-0.5 ${
                  index < current ? "bg-fg" : "bg-fg/10"
                }`}
              />
            )}
            <span
              className={`relative flex h-6 w-6 items-center justify-center rounded-full ${
                done ? "bg-fg text-bg" : "border-2 border-fg/15 bg-surface"
              }`}
            >
              {done && <Check className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" />}
            </span>
            <span
              // Five long words don't fit on a phone: there, only the current one is written out
              className={`mt-2 block text-xs leading-tight sm:text-sm ${
                steps.length > 4 && index !== current ? "max-sm:sr-only" : ""
              } ${
                index === current ? "font-medium" : done ? "text-fg/70" : "text-fg/60"
              }`}
            >
              {step}
              <span className="sr-only"> ({done ? t("done") : t("not yet")})</span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}
