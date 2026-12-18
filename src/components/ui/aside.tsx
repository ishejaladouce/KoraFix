import type { LucideIcon } from "lucide-react";
import { IconTile } from "@/components/ui/layout";

/** Numbered steps next to a form */
export function StepList({ steps }: { steps: string[] }) {
  return (
    <ol className="grid max-w-md gap-5">
      {steps.map((step, index) => (
        <li key={step} className="flex gap-4">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-beige text-sm font-medium">
            {index + 1}
          </span>
          <span className="pt-1 leading-relaxed text-ink/80">{step}</span>
        </li>
      ))}
    </ol>
  );
}

export function ReasonList({ reasons }: { reasons: { icon: LucideIcon; title: string; text: string }[] }) {
  return (
    <ul className="grid max-w-md gap-6">
      {reasons.map(({ icon, title, text }) => (
        <li key={title} className="flex gap-4">
          <IconTile icon={icon} />
          <div>
            <h2 className="text-lg">{title}</h2>
            <p className="mt-0.5 leading-relaxed text-ink/70">{text}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
