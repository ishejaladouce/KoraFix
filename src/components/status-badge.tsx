"use client";

import type { JobStatus, OrderStatus, PaymentStatus } from "@/generated/prisma/enums";
import {
  JOB_LABEL,
  JOB_TONE,
  ORDER_LABEL,
  ORDER_TONE,
  PAYMENT_LABEL,
  PAYMENT_TONE,
  type Tone,
} from "@/lib/status";
import { useT } from "@/i18n/client";

const tones: Record<Tone, string> = {
  solid: "bg-fg text-bg",
  soft: "bg-soft text-fg",
  outline: "border border-fg/25 text-fg",
  muted: "bg-fg/5 text-fg/65",
};

export function Badge({ tone = "soft", children }: { tone?: Tone; children: React.ReactNode }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-full px-3 py-1 text-xs font-medium whitespace-nowrap ${tones[tone]}`}
    >
      {children}
    </span>
  );
}

export function JobBadge({ status }: { status: JobStatus }) {
  const t = useT();
  return <Badge tone={JOB_TONE[status]}>{t.say(JOB_LABEL[status])}</Badge>;
}

export function OrderBadge({ status }: { status: OrderStatus }) {
  const t = useT();
  return <Badge tone={ORDER_TONE[status]}>{t.say(ORDER_LABEL[status])}</Badge>;
}

export function PaymentBadge({ status, closed = false }: { status: PaymentStatus; closed?: boolean }) {
  const t = useT();
  // The job or order was cancelled before any money moved
  if (closed && status === "PENDING") return <Badge tone="muted">{t("Not charged")}</Badge>;
  if (closed && status === "HELD") return <Badge tone="soft">{t("Refund on its way")}</Badge>;
  return <Badge tone={PAYMENT_TONE[status]}>{t.say(PAYMENT_LABEL[status])}</Badge>;
}
