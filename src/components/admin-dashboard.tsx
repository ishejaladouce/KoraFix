"use client";

import { useState } from "react";
import { formatRwf } from "@/data/services";
import type { Fundi, Job, MaterialOrder, Payment, PaymentStatus, Shop } from "@/lib/types";
import { StatusBadge } from "@/components/status-badge";

const tabs = ["Overview", "Fundis", "Jobs", "Orders", "Payments", "Shops"] as const;
type Tab = (typeof tabs)[number];
type FundiState = "verified" | "pending" | "rejected";

type Props = {
  fundis: Fundi[];
  shops: Shop[];
  jobs: Job[];
  orders: MaterialOrder[];
  payments: Payment[];
};

const paymentLabels: Record<PaymentStatus, string> = {
  pending: "Waiting",
  held: "Held",
  released: "Released",
  refunded: "Refunded",
};

const th = "px-4 py-3 text-left text-[11px] font-medium uppercase tracking-[0.15em] text-ink/50";
const td = "px-4 py-3 align-top text-sm";
const smallButton = "rounded-full px-3 py-1.5 text-xs transition-colors";

function Table({ head, children }: { head: string[]; children: React.ReactNode }) {
  return (
    <div className="mt-6 overflow-x-auto rounded-2xl bg-white/60">
      <table className="w-full min-w-[640px]">
        <thead className="border-b border-ink/10">
          <tr>
            {head.map((title) => (
              <th key={title} className={th}>
                {title}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-ink/10">{children}</tbody>
      </table>
    </div>
  );
}

export function AdminDashboard({ fundis, shops, jobs, orders, payments }: Props) {
  const [tab, setTab] = useState<Tab>("Overview");
  const [fundiState, setFundiState] = useState<Record<string, FundiState>>(() =>
    Object.fromEntries(fundis.map((fundi) => [fundi.id, fundi.verified ? "verified" : "pending"])),
  );
  const [paymentState, setPaymentState] = useState<Record<string, PaymentStatus>>(() =>
    Object.fromEntries(payments.map((payment) => [payment.id, payment.status])),
  );

  const fundiName = (id?: string) => fundis.find((fundi) => fundi.id === id)?.name ?? "—";
  const shopName = (id: string) => shops.find((shop) => shop.id === id)?.name ?? "—";
  const sumWhere = (status: PaymentStatus) =>
    payments.filter((p) => paymentState[p.id] === status).reduce((sum, p) => sum + p.amount, 0);

  const pendingFundis = fundis.filter((fundi) => fundiState[fundi.id] === "pending");
  const openJobs = jobs.filter((job) => job.status !== "completed" && job.status !== "cancelled");
  const jobsWithoutFundi = jobs.filter((job) => job.status === "requested");
  const openOrders = orders.filter((order) => order.status !== "delivered" && order.status !== "rejected");
  const ordersToConfirm = orders.filter((order) => order.status === "placed");

  const stats = [
    { label: "Open jobs", value: String(openJobs.length) },
    { label: "Open orders", value: String(openOrders.length) },
    { label: "Money held", value: formatRwf(sumWhere("held")) },
    { label: "Paid out", value: formatRwf(sumWhere("released")) },
  ];

  const attention: { text: string; count: number; tab: Tab }[] = [
    { text: "Fundis waiting for verification", count: pendingFundis.length, tab: "Fundis" },
    { text: "Jobs still looking for a fundi", count: jobsWithoutFundi.length, tab: "Jobs" },
    { text: "Orders waiting for the shop to confirm", count: ordersToConfirm.length, tab: "Orders" },
  ];

  return (
    <>
      {/* Tabs */}
      <div className="mt-10 flex gap-2 overflow-x-auto border-b border-ink/10 pb-3">
        {tabs.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setTab(item)}
            className={`flex shrink-0 items-center gap-2 rounded-full px-5 py-2 text-sm transition-colors ${
              tab === item ? "bg-ink text-cream" : "text-ink/60 hover:text-ink"
            }`}
          >
            {item}
            {item === "Fundis" && pendingFundis.length > 0 && (
              <span className="rounded-full bg-taupe px-1.5 text-[10px] text-cream">
                {pendingFundis.length}
              </span>
            )}
          </button>
        ))}
      </div>

      {tab === "Overview" && (
        <div className="mt-8">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {stats.map((stat) => (
              <div key={stat.label} className="rounded-2xl bg-white/60 p-6">
                <p className="text-xs text-ink/50">{stat.label}</p>
                <p className="mt-2 font-serif text-3xl">{stat.value}</p>
              </div>
            ))}
          </div>

          <h2 className="mt-12 text-3xl">Needs attention</h2>
          <div className="mt-6 divide-y divide-ink/10 rounded-2xl bg-white/60">
            {attention.map((item) => (
              <div key={item.text} className="flex items-center justify-between gap-4 px-6 py-4">
                <p className="text-sm">
                  <span className="mr-3 font-serif text-2xl">{item.count}</span>
                  {item.text}
                </p>
                <button
                  type="button"
                  onClick={() => setTab(item.tab)}
                  className={`${smallButton} border border-ink/15 hover:border-ink`}
                >
                  View
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "Fundis" && (
        <Table head={["Name", "Skills", "Areas", "Rating", "Status"]}>
          {fundis.map((fundi) => {
            const state = fundiState[fundi.id];
            return (
              <tr key={fundi.id}>
                <td className={td}>
                  <p className="font-medium">{fundi.name}</p>
                  <p className="text-xs text-ink/50">
                    {fundi.phone} · {fundi.experience}
                    {fundi.workType === "team" ? ` · Team of ${fundi.teamSize}` : ""}
                  </p>
                </td>
                <td className={td}>{fundi.skills.join(", ")}</td>
                <td className={td}>{fundi.areas.join(", ")}</td>
                <td className={td}>{fundi.jobsDone > 0 ? `${fundi.rating.toFixed(1)} ★` : "New"}</td>
                <td className={td}>
                  {state === "pending" ? (
                    <div className="flex gap-2">
                      {/* TODO (backend): save the decision */}
                      <button
                        type="button"
                        onClick={() => setFundiState({ ...fundiState, [fundi.id]: "verified" })}
                        className={`${smallButton} bg-ink text-cream hover:bg-ink/85`}
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        onClick={() => setFundiState({ ...fundiState, [fundi.id]: "rejected" })}
                        className={`${smallButton} border border-ink/15 hover:border-ink`}
                      >
                        Reject
                      </button>
                    </div>
                  ) : (
                    <span className={`text-xs ${state === "verified" ? "text-ink" : "text-red-700"}`}>
                      {state === "verified" ? "Verified" : "Rejected"}
                    </span>
                  )}
                </td>
              </tr>
            );
          })}
        </Table>
      )}

      {tab === "Jobs" && (
        <Table head={["Job", "Customer", "Area · Date", "Fundi", "Price", "Status"]}>
          {jobs.map((job) => (
            <tr key={job.id}>
              <td className={td}>
                <p className="font-medium">{job.title}</p>
                <p className="text-xs text-ink/50">{job.kind === "quick_fix" ? "Quick fix" : "Quote"}</p>
              </td>
              <td className={td}>{job.customerName}</td>
              <td className={td}>
                {job.area} · {job.date}
              </td>
              <td className={td}>{fundiName(job.fundiId)}</td>
              <td className={td}>{job.price ? formatRwf(job.price) : "—"}</td>
              <td className={td}>
                <StatusBadge status={job.status} />
              </td>
            </tr>
          ))}
        </Table>
      )}

      {tab === "Orders" && (
        <Table head={["Order", "Customer", "Shop", "Delivery", "Status"]}>
          {orders.map((order) => (
            <tr key={order.id}>
              <td className={`${td} font-medium`}>{order.id.toUpperCase()}</td>
              <td className={td}>{order.customerName}</td>
              <td className={td}>{shopName(order.shopId)}</td>
              <td className={td}>
                {order.area} · {order.deliveryDate} · {order.deliverySlot}
              </td>
              <td className={td}>
                <StatusBadge status={order.status} />
              </td>
            </tr>
          ))}
        </Table>
      )}

      {tab === "Payments" && (
        <Table head={["Payment", "For", "Amount", "Method · Date", "Status"]}>
          {payments.map((payment) => {
            const state = paymentState[payment.id];
            return (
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
                  {state === "held" ? (
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs text-ink/60">Held</span>
                      {/* TODO (backend): real payouts and refunds */}
                      <button
                        type="button"
                        onClick={() => setPaymentState({ ...paymentState, [payment.id]: "released" })}
                        className={`${smallButton} bg-ink text-cream hover:bg-ink/85`}
                      >
                        Release
                      </button>
                      <button
                        type="button"
                        onClick={() => setPaymentState({ ...paymentState, [payment.id]: "refunded" })}
                        className={`${smallButton} border border-ink/15 hover:border-ink`}
                      >
                        Refund
                      </button>
                    </div>
                  ) : (
                    <span className="text-xs">{paymentLabels[state]}</span>
                  )}
                </td>
              </tr>
            );
          })}
        </Table>
      )}

      {tab === "Shops" && (
        <Table head={["Shop", "Location", "Delivers to", "Delivery", "Status"]}>
          {shops.map((shop) => (
            <tr key={shop.id}>
              <td className={td}>
                <p className="font-medium">{shop.name}</p>
                <p className="text-xs text-ink/50">{shop.phone}</p>
              </td>
              <td className={td}>{shop.location}</td>
              <td className={td}>{shop.deliversTo.join(", ")}</td>
              <td className={td}>
                {formatRwf(shop.deliveryFee)} · {shop.deliveryTime}
              </td>
              <td className={`${td} text-xs`}>{shop.verified ? "Verified" : "Pending"}</td>
            </tr>
          ))}
        </Table>
      )}
    </>
  );
}