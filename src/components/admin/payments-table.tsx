import { PaymentButtons } from "@/components/admin/decide-buttons";
import { Cell, Row } from "@/components/admin/ui";
import { Badge, PaymentBadge } from "@/components/status-badge";
import { formatPhone, formatRwf } from "@/lib/format";
import type { PaymentRow } from "@/lib/queries/admin";
import { METHOD_LABEL } from "@/lib/status";
import { getT } from "@/i18n/server";

export async function PaymentsTable({ payments, canSend }: { payments: PaymentRow[]; canSend: boolean }) {
  const t = await getT();
  return payments.map((payment) => {
    const hasNext =
      (payment.status === "PENDING" && !payment.closed) ||
      (payment.status === "HELD" && (payment.closed || payment.finished));
    return (
      <Row key={payment.id}>
        <Cell label={t("For")} main>
          <p className="font-medium">{t.say(payment.what)}</p>
          <p className="text-sm text-fg/65">
            {payment.to ? `${payment.to} · ` : ""}
            {t.moment(payment.createdAt)}
          </p>
        </Cell>
        <Cell label={t("Customer")}>{t.say(payment.customer)}</Cell>
        <Cell label={t("Amount")}>
          <span className="font-medium">{formatRwf(payment.amount)}</span>
        </Cell>
        <Cell label={t("Method")}>
          <p>{METHOD_LABEL[payment.method]}</p>
          {payment.phone && <p className="text-fg/65">{formatPhone(payment.phone)}</p>}
        </Cell>
        <Cell label={t("Status")}>
          <div className="flex flex-wrap justify-end gap-1.5 lg:justify-start">
            <PaymentBadge status={payment.status} closed={payment.closed} />
            {payment.test && <Badge tone="outline">{t("Test")}</Badge>}
          </div>
          {payment.problem && (payment.status === "PENDING" || payment.status === "HELD") && (
            <p className="mt-1.5 text-sm text-fg/70">{t("Last try: {}", t.say(payment.problem))}</p>
          )}
        </Cell>
        <Cell label={t("Next step")}>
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
              {payment.status === "HELD" ? t("Waiting for the code") : t("Nothing to do")}
            </span>
          )}
        </Cell>
      </Row>
    );
  });
}
