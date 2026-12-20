"use client";

import { ArrowRight, Check, CircleAlert, Clock, Loader2 } from "lucide-react";
import type { Step } from "@/lib/next-step";
import { useT } from "@/i18n/client";

const ICON = { act: ArrowRight, problem: CircleAlert, wait: Clock, busy: Loader2, done: Check };

/** One clear sentence about now and next. Filled when this person has to do something. */
export function NextStep({ step, className = "" }: { step: Pick<Step, "mood" | "title" | "text">; className?: string }) {
  const t = useT();
  const Icon = ICON[step.mood];
  const strong = step.mood === "act" || step.mood === "problem";
  return (
    <div className={`flex items-start gap-3.5 rounded-2xl p-4 sm:p-5 ${strong ? "bg-fg text-bg" : "bg-soft text-fg"} ${className}`}>
      <span
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${strong ? "bg-bg text-fg" : "bg-fg text-bg"}`}
      >
        <Icon
          className={`h-4 w-4 ${step.mood === "busy" ? "animate-spin motion-reduce:animate-none" : ""}`}
          strokeWidth={2}
          aria-hidden="true"
        />
      </span>
      <div className="min-w-0">
        <p className={`text-xs ${strong ? "text-bg/75" : "text-fg/70"}`}>
          {strong ? t("Your next step") : step.mood === "busy" ? t("In progress") : t("What happens now")}
        </p>
        <p className="mt-0.5 font-medium">{step.title}</p>
        <p className={`mt-0.5 text-sm leading-relaxed ${strong ? "text-bg/80" : "text-fg/75"}`}>{step.text}</p>
      </div>
    </div>
  );
}
