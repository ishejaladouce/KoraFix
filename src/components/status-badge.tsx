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

const tones: Record<Tone, string> = {
  solid: "bg-ink text-white",
  soft: "bg-beige text-ink",
  outline: "border border-ink/25 text-ink",
  muted: "bg-ink/5 text-ink/65",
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

export const JobBadge = ({ status }: { status: JobStatus }) => (
  <Badge tone={JOB_TONE[status]}>{JOB_LABEL[status]}</Badge>
);

export const OrderBadge = ({ status }: { status: OrderStatus }) => (
  <Badge tone={ORDER_TONE[status]}>{ORDER_LABEL[status]}</Badge>
);

export function PaymentBadge({ status, closed = false }: { status: PaymentStatus; closed?: boolean }) {
  // The job or order was cancelled before any money moved
  if (closed && status === "PENDING") return <Badge tone="muted">Not charged</Badge>;
  if (closed && status === "HELD") return <Badge tone="soft">Refund on its way</Badge>;
  return <Badge tone={PAYMENT_TONE[status]}>{PAYMENT_LABEL[status]}</Badge>;
}
