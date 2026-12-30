import { getT } from "@/i18n/server";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/session";
import { shortRef } from "@/lib/format";
import { toRwandaPhone } from "@/lib/validation";
import type { Prisma } from "@/generated/prisma/client";
import { ApplicationStatus, JobStatus, OrderStatus, PaymentStatus, Role } from "@/generated/prisma/enums";

/* Every query here checks for the ADMIN role itself, so no page can forget it. */

export type Point = { label: string; value: number };
const LIMIT = 200;
const DAY = 24 * 60 * 60 * 1000;

const pick = <T extends string>(all: Record<T, T>, value: string): T | undefined =>
  Object.hasOwn(all, value) ? (value as T) : undefined;

const contains = (q: string) => ({ contains: q, mode: "insensitive" as const });

/** "0781 112 233" and "+250781112233" both find the same phone number */
const phoneSearch = (q: string) => {
  const digits = q.replace(/\D/g, "").replace(/^(250|0)/, "");
  return digits.length >= 3 ? [{ phone: { contains: digits } }] : [];
};

/** References shown on screen are the end of the id in capitals */
const refSearch = (q: string) => ({ id: { endsWith: q.toLowerCase() } });

/** Weeks that start on Monday, as { label, from, to } */
function weeks(before: number, after: number, label: (date: Date) => string) {
  const today = new Date(Date.now() + 2 * 60 * 60 * 1000); // Kigali
  today.setUTCHours(0, 0, 0, 0);
  const monday = today.getTime() - ((today.getUTCDay() + 6) % 7) * DAY;
  return Array.from({ length: before + after + 1 }, (_, index) => {
    const from = new Date(monday + (index - before) * 7 * DAY);
    return { label: label(from), from, to: new Date(from.getTime() + 7 * DAY) };
  });
}

function perWeek(range: ReturnType<typeof weeks>, rows: { at: Date; value: number }[]): Point[] {
  return range.map(({ label, from, to }) => ({
    label,
    value: rows.filter((row) => row.at >= from && row.at < to).reduce((sum, row) => sum + row.value, 0),
  }));
}

export async function getOverview() {
  await requireRole("/admin", "ADMIN");
  const t = await getT();
  const range = weeks(6, 1, t.date);
  const since = range[0].from;

  const [jobs, orders, payments, fundis, shops, recentPayments, recentJobs, latest, unpaid, refunds, services] =
    await Promise.all([
      prisma.job.groupBy({ by: ["status"], _count: true }),
      prisma.materialOrder.groupBy({ by: ["status"], _count: true }),
      prisma.payment.groupBy({ by: ["status"], where: notFee, _sum: { amount: true } }),
      prisma.fundiProfile.groupBy({ by: ["status"], _count: true }),
      prisma.shop.groupBy({ by: ["status"], _count: true }),
      prisma.payment.findMany({
        where: { ...notFee, status: { in: ["HELD", "RELEASED"] }, createdAt: { gte: since } },
        select: { createdAt: true, amount: true },
      }),
      prisma.job.findMany({
        where: { status: { not: "CANCELLED" }, date: { gte: since } },
        select: { date: true },
      }),
      prisma.job.findMany({
        select: { id: true, title: true, customerName: true, area: true, status: true, date: true },
        orderBy: { createdAt: "desc" },
        take: 6,
      }),
      prisma.payment.count({ where: { status: "PENDING", ...openTarget } }),
      prisma.payment.count({ where: { status: "HELD", ...closedTarget } }),
      prisma.service.count({ where: { active: true } }),
    ]);

  const count = (rows: { status: string; _count: number }[], ...statuses: string[]) =>
    rows.filter((row) => statuses.includes(row.status)).reduce((sum, row) => sum + row._count, 0);
  const money = (status: string) =>
    payments.find((row) => row.status === status)?._sum.amount ?? 0;

  return {
    hasServices: services > 0,
    openJobs: count(jobs, "REQUESTED", "QUOTED", "ASSIGNED", "IN_PROGRESS"),
    openOrders: count(orders, "PLACED", "CONFIRMED", "OUT_FOR_DELIVERY"),
    held: money("HELD"),
    released: money("RELEASED"),
    attention: [
      { text: "Fundis to approve", count: count(fundis, "PENDING"), href: "/admin/fundis?status=PENDING" },
      { text: "Shops to approve", count: count(shops, "PENDING"), href: "/admin/shops?status=PENDING" },
      { text: "Payments to collect", count: unpaid, href: "/admin/payments?status=PENDING" },
      { text: "Refunds to send", count: refunds, href: "/admin/payments?status=HELD" },
      { text: "Jobs without a fundi", count: count(jobs, "REQUESTED"), href: "/admin/jobs?status=REQUESTED" },
      { text: "Orders to confirm", count: count(orders, "PLACED"), href: "/admin/orders?status=PLACED" },
    ],
    moneyPerWeek: perWeek(range.slice(0, -1), recentPayments.map((row) => ({ at: row.createdAt, value: row.amount }))),
    jobsPerWeek: perWeek(range, recentJobs.map((row) => ({ at: row.date, value: 1 }))),
    latest,
  };
}

/** Fundis' monthly fees are KoFi's own income: they are shown on Admin > Fundis, not with job and order money */
const notFee = { kind: { not: "MEMBERSHIP" } } satisfies Prisma.PaymentWhereInput;

/** The job or order behind a payment is still going (or finished well) */
const openTarget = {
  OR: [{ job: { status: { not: "CANCELLED" } } }, { order: { status: { not: "REJECTED" } } }],
} satisfies Prisma.PaymentWhereInput;

const closedTarget = {
  OR: [{ job: { status: "CANCELLED" } }, { order: { status: "REJECTED" } }],
} satisfies Prisma.PaymentWhereInput;

export async function getAnalytics() {
  await requireRole("/admin/analytics", "ADMIN");
  const real = { status: { not: "CANCELLED" } } satisfies Prisma.JobWhereInput;

  const [services, areas, kinds, ratings, fundis, sellers, methods, customers] = await Promise.all([
    prisma.job.groupBy({ by: ["title"], where: { ...real, kind: "QUICK_FIX" }, _count: true }),
    prisma.job.groupBy({ by: ["area"], where: real, _count: true }),
    prisma.job.groupBy({ by: ["status"], _count: true }),
    prisma.job.aggregate({ where: { rating: { not: null } }, _avg: { rating: true }, _count: true }),
    prisma.fundiProfile.findMany({
      where: { status: "APPROVED", jobsDone: { gt: 0 } },
      select: { name: true, jobsDone: true },
      orderBy: { jobsDone: "desc" },
      take: 6,
    }),
    prisma.orderItem.findMany({
      where: { order: { status: { not: "REJECTED" } } },
      select: { quantity: true, price: true, product: { select: { name: true } } },
    }),
    prisma.payment.groupBy({
      by: ["method"],
      where: { ...notFee, status: { in: ["HELD", "RELEASED"] } },
      _sum: { amount: true },
    }),
    prisma.job.groupBy({ by: ["customerId"], where: real, _count: true }),
  ]);

  const top = (points: Point[]) => points.sort((a, b) => b.value - a.value).slice(0, 6);
  const products = new Map<string, number>();
  for (const { product, quantity, price } of sellers) {
    products.set(product.name, (products.get(product.name) ?? 0) + quantity * price);
  }
  const status = (...list: string[]) =>
    kinds.filter((row) => list.includes(row.status)).reduce((sum, row) => sum + row._count, 0);
  const finished = status("COMPLETED");
  const ended = finished + status("CANCELLED");

  return {
    finishedRate: ended ? Math.round((finished / ended) * 100) : null,
    rating: ratings._avg.rating,
    ratingCount: ratings._count,
    customers: customers.length,
    returning: customers.filter((row) => row._count > 1).length,
    services: top(services.map((row) => ({ label: row.title, value: row._count }))),
    areas: top(areas.map((row) => ({ label: row.area, value: row._count }))),
    fundis: top(fundis.map((row) => ({ label: row.name, value: row.jobsDone }))),
    products: top([...products].map(([label, value]) => ({ label, value }))),
    methods: methods.map((row) => ({ method: row.method, amount: row._sum.amount ?? 0 })),
  };
}

export type ListFilter = { status: string; q: string };

type Counted = { status: string; _count: number }[];
const toCounts = (rows: Counted) => Object.fromEntries(rows.map((row) => [row.status, row._count]));

export async function listJobs({ status, q }: ListFilter) {
  await requireRole("/admin/jobs", "ADMIN");
  const [rows, counts] = await Promise.all([
    prisma.job.findMany({
      where: {
        status: pick(JobStatus, status),
        ...(q && {
          OR: [
            { title: contains(q) }, { customerName: contains(q) }, { area: contains(q) },
            { fundi: { name: contains(q) } }, refSearch(q),
          ],
        }),
      },
      include: { fundi: { select: { name: true } }, _count: { select: { quotes: true } } },
      orderBy: { createdAt: "desc" },
      take: LIMIT,
    }),
    prisma.job.groupBy({ by: ["status"], _count: true }),
  ]);
  return { rows, counts: toCounts(counts) };
}

export async function listOrders({ status, q }: ListFilter) {
  await requireRole("/admin/orders", "ADMIN");
  const [rows, counts] = await Promise.all([
    prisma.materialOrder.findMany({
      where: {
        status: pick(OrderStatus, status),
        ...(q && {
          OR: [
            { customerName: contains(q) }, { area: contains(q) },
            { shop: { name: contains(q) } }, refSearch(q),
          ],
        }),
      },
      include: { shop: { select: { name: true } }, items: { select: { quantity: true, price: true } } },
      orderBy: { createdAt: "desc" },
      take: LIMIT,
    }),
    prisma.materialOrder.groupBy({ by: ["status"], _count: true }),
  ]);
  return { rows, counts: toCounts(counts) };
}

export async function listPayments({ status, q }: ListFilter) {
  await requireRole("/admin/payments", "ADMIN");
  const [rows, counts] = await Promise.all([
    prisma.payment.findMany({
      where: {
        ...notFee,
        status: pick(PaymentStatus, status),
        ...(q && {
          OR: [{ user: { name: contains(q) } }, { job: { title: contains(q) } }, ...phoneSearch(q), refSearch(q)],
        }),
      },
      include: {
        user: { select: { name: true } },
        job: { select: { title: true, status: true } },
        order: { select: { id: true, status: true, shop: { select: { name: true } } } },
        transfers: { orderBy: { createdAt: "desc" } },
      },
      orderBy: { createdAt: "desc" },
      take: LIMIT,
    }),
    prisma.payment.groupBy({ by: ["status"], where: notFee, _count: true, _sum: { amount: true } }),
  ]);
  return {
    rows: rows.map((row) => {
      const state = row.job?.status ?? row.order?.status;
      return {
        id: row.id,
        ref: shortRef(row.id),
        what: row.job ? row.job.title : `Materials, order ${shortRef(row.order?.id ?? "")}`,
        to: row.order?.shop.name ?? null,
        customer: row.user?.name ?? "Unknown",
        phone: row.phone,
        method: row.method,
        amount: row.amount,
        status: row.status,
        createdAt: row.createdAt,
        closed: state === "CANCELLED" || state === "REJECTED",
        finished: state === "COMPLETED" || state === "DELIVERED",
        test: row.transfers.some((transfer) => transfer.test),
        problem: row.transfers[0]?.status === "FAILED" ? row.transfers[0].reason : null,
      };
    }),
    counts: toCounts(counts),
    sums: Object.fromEntries(counts.map((row) => [row.status, row._sum.amount ?? 0])),
  };
}
export type PaymentRow = Awaited<ReturnType<typeof listPayments>>["rows"][number];

export async function listFundis({ status, q }: ListFilter) {
  await requireRole("/admin/fundis", "ADMIN");
  const [rows, counts] = await Promise.all([
    prisma.fundiProfile.findMany({
      where: {
        status: pick(ApplicationStatus, status),
        ...(q && { OR: [{ name: contains(q) }, ...phoneSearch(q), { skills: { has: capital(q) } }, { areas: { has: capital(q) } }] }),
      },
      orderBy: [{ status: "asc" }, { createdAt: "desc" }],
      take: LIMIT,
    }),
    prisma.fundiProfile.groupBy({ by: ["status"], _count: true }),
  ]);
  return { rows, counts: toCounts(counts) };
}

export async function listShops({ status, q }: ListFilter) {
  await requireRole("/admin/shops", "ADMIN");
  const [rows, counts] = await Promise.all([
    prisma.shop.findMany({
      where: {
        status: pick(ApplicationStatus, status),
        ...(q && { OR: [{ name: contains(q) }, { ownerName: contains(q) }, { location: contains(q) }, ...phoneSearch(q)] }),
      },
      include: { _count: { select: { products: { where: { archived: false } }, orders: true } } },
      orderBy: [{ status: "asc" }, { createdAt: "desc" }],
      take: LIMIT,
    }),
    prisma.shop.groupBy({ by: ["status"], _count: true }),
  ]);
  return { rows, counts: toCounts(counts) };
}

export async function listServices({ status, q }: ListFilter) {
  await requireRole("/admin/services", "ADMIN");
  const [rows, counts] = await Promise.all([
    prisma.service.findMany({
      where: {
        ...(status === "ACTIVE" || status === "HIDDEN" ? { active: status === "ACTIVE" } : {}),
        ...(q && { OR: [{ title: contains(q) }, { category: contains(q) }, { description: contains(q) }] }),
      },
      include: { _count: { select: { jobs: true } } },
      orderBy: [{ active: "desc" }, { category: "asc" }, { price: "asc" }],
      take: LIMIT,
    }),
    prisma.service.groupBy({ by: ["active"], _count: true }),
  ]);
  return {
    rows,
    counts: toCounts(counts.map((row) => ({ status: row.active ? "ACTIVE" : "HIDDEN", _count: row._count }))),
  };
}
export type ServiceRow = Awaited<ReturnType<typeof listServices>>["rows"][number];

export async function listUsers({ status, q }: ListFilter) {
  const me = await requireRole("/admin/users", "ADMIN");
  const owner = toRwandaPhone(process.env.ADMIN_PHONE ?? "");
  const digits = q.replace(/\D/g, "").replace(/^(250|0)/, "");
  const [rows, counts, suspended] = await Promise.all([
    prisma.user.findMany({
      where: {
        ...(status === "SUSPENDED" ? { suspended: true } : { role: pick(Role, status) }),
        ...(q && {
          OR: [{ name: contains(q) }, ...(digits.length >= 3 ? [{ phoneNumber: { contains: digits } }] : [])],
        }),
      },
      select: { id: true, name: true, phoneNumber: true, role: true, suspended: true, createdAt: true },
      orderBy: { createdAt: "desc" },
      take: LIMIT,
    }),
    prisma.user.groupBy({ by: ["role"], _count: true }),
    prisma.user.count({ where: { suspended: true } }),
  ]);
  return {
    rows: rows.map((user) => ({
      ...user,
      // Nobody can lock out themselves or the owner
      locked: user.id === me.id || (owner !== null && user.phoneNumber === owner),
    })),
    counts: { ...toCounts(counts.map((row) => ({ status: row.role, _count: row._count }))), SUSPENDED: suspended },
  };
}

const capital = (word: string) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
