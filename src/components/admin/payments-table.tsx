import { PaymentButtons } from "@/components/admin/decide-buttons";
import { Cell, Row } from "@/components/admin/ui";
import { Badge, PaymentBadge } from "@/components/status-badge";
import { formatMoment, formatPhone, formatRwf } from "@/lib/format";
import type { PaymentRow } from "@/lib/queries/admin";
import { METHOD_LABEL } from "@/lib/status";

export function PaymentsTable({ payments, canSend }: { payments: PaymentRow[]; canSend: boolean }) {
  return payments.map((payment) => {
    const hasNext =
      (payment.status === "PENDING" && !payment.closed) ||
      (payment.status === "HELD" && (payment.closed || payment.finished));
    return (
      <Row key={payment.id}>
        <Cell label="For" main>
          <p className="font-medium">{payment.what}</p>
          <p className="text-sm text-fg/65">
            {payment.to ? `${payment.to} · ` : ""}
            {formatMoment(payment.createdAt)}
          </p>
        </Cell>
        <Cell label="Customer">{payment.customer}</Cell>
        <Cell label="Amount">
          <span className="font-medium">{formatRwf(payment.amount)}</span>
        </Cell>
        <Cell label="Method">
          <p>{METHOD_LABEL[payment.method]}</p>
          {payment.phone && <p className="text-fg/65">{formatPhone(payment.phone)}</p>}
        </Cell>
        <Cell label="Status">
          <div className="flex flex-wrap justify-end gap-1.5 lg:justify-start">
            <PaymentBadge status={payment.status} closed={payment.closed} />
            {payment.test && <Badge tone="outline">Test</Badge>}
          </div>
          {payment.problem && (payment.status === "PENDING" || payment.status === "HELD") && (
            <p className="mt-1.5 text-sm text-fg/70">Last try: {payment.problem}</p>
          )}
        </Cell>
        <Cell label="Next step">
          {hasNext ? (
            <PaymentButtons
              id={payment.id}
              status={payment.status}
              closed={payment.closed}
              finished={payment.finished}
              canSend={canSend}
            />
          ) : (
            <span className="text-fg/65">
              {payment.status === "HELD" ? "Waiting for the code" : "Nothing to do"}
            </span>
          )}
        </Cell>
      </Row>
    );
  });
}
