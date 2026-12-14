"use client";

import { useState } from "react";
import { formatRwf } from "@/data/services";
import type { Payment, PaymentStatus } from "@/lib/types";
import { DataTable, smallButton, td } from "@/components/admin/ui";

const labels: Record<PaymentStatus, string> = {
  pending: "Waiting",
  held: "Held",
  released: "Released",
  refunded: "Refunded",
};

export function PaymentsTable({ payments }: { payments: Payment[] }) {
  const [state, setState] = useState<Record<string, PaymentStatus>>(() =>
    Object.fromEntries(payments.map((payment) => [payment.id, payment.status])),
  );

  return (
    <DataTable head={["Payment", "For", "Amount", "Method · Date", "Status"]}>
      {payments.map((payment) => (
        <tr key={payment.id}>
          <td className={`${td} font-medium`}>{payment.id.toUpperCase()}</td>
          <td className={td}>
            {payment.kind === "job" ? "Job" : "Materials"} {payment.refId.toUpperCase()}
          </td>
          <td className={td}>{formatRwf(payment.amount)}</td>
          <td className={td}>
            {payment.method} · {payment.date}
          </td>
          <td className={td}>
            {state[payment.id] === "held" ? (
              <div className="flex flex-wrap items-center gap-2">
                {/* TODO (backend): real payouts and refunds */}
                <button
                  type="button"
                  onClick={() => setState({ ...state, [payment.id]: "released" })}
                  className={`${smallButton} bg-ink text-cream hover:bg-ink/85`}
                >
                  Release
                </button>
                <button
                  type="button"
                  onClick={() => setState({ ...state, [payment.id]: "refunded" })}
                  className={`${smallButton} border border-ink/15 hover:border-ink`}
                >
                  Refund
                </button>
              </div>
            ) : (
              <span className="text-xs">{labels[state[payment.id]]}</span>
            )}
          </td>
        </tr>
      ))}
    </DataTable>
  );
}