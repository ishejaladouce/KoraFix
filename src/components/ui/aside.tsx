import type { LucideIcon } from "lucide-react";
import { IconTile } from "@/components/ui/layout";

/** Items next to a form, joined by one thin line */
function Line({ children, last }: { children: React.ReactNode; last: boolean }) {
  return (
    <span className="relative flex flex-col items-center">
      {children}
      {!last && <span aria-hidden="true" className="w-px flex-1 bg-fg/15" />}
    </span>
  );
}

/** Numbered steps next to a form */
export function StepList({ steps }: { steps: string[] }) {
  return (
    <ol className="max-w-md">
      {steps.map((step, index) => (
        <li key={step} className="flex gap-5">
          <Line last={index === steps.length - 1}>
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-fg/20 text-xs font-medium tabular-nums">
              0{index + 1}
            </span>
          </Line>
          <span className="pt-2 pb-8 leading-relaxed text-fg/80">{step}</span>
        </li>
      ))}
    </ol>
  );
}

export function ReasonList({ reasons }: { reasons: { icon: LucideIcon; title: string; text: string }[] }) {
  return (
    <ul className="max-w-md">
      {reasons.map(({ icon, title, text }, index) => (
        <li key={title} className="flex gap-5">
          <Line last={index === reasons.length - 1}>
            <IconTile icon={icon} />
          </Line>
          <div className="pt-1.5 pb-9">
            <h2 className="text-xl">{title}</h2>
            <p className="mt-1.5 leading-relaxed text-fg/70">{text}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
