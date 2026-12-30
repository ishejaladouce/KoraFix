import { FUNDI_FEE, addPaidMonth } from "@/lib/membership";
import { prisma } from "@/lib/prisma";
import type { ActionResult, PayMethodValue } from "@/lib/validation";
import type { Prisma, Transfer } from "@/generated/prisma/client";

/*
  How money moves in KoFi.

  - "test":   the whole MoMo/Airtel flow with practice money. The customer sees a pretend
              phone and presses Approve. No payment company is contacted.
  - "manual": staff collect and send the money themselves and record it in Admin > Payments.

  Switch with PAYMENTS_MODE in .env (laptop) and in Vercel (live site). On the laptop the
  default is "test". On the live site it is "manual", so nobody can ever "pay" with practice
  money by accident.

  TODO (real payments): when the client's account with a payment company is approved, add a
  "live" mode here. startCharge and sendMoney then send the transfer to the company (use
  transfer.id as their reference, so a retry can't pay twice), and the company's signed
  callback calls settle().
*/
export type PaymentMode = "test" | "manual";

export function paymentMode(): PaymentMode {
  const mode = process.env.PAYMENTS_MODE;
  if (mode === "test" || mode === "manual") return mode;
  return process.env.NODE_ENV === "production" ? "manual" : "test";
}

/** A request on the customer's phone stops working after 3 minutes */
const CHARGE_MINUTES = 3;
const WAITING: ActionResult = {
  ok: false,
  error: "A payment request is still open. Answer it first, or wait 3 minutes.",
};
const CHANGED: ActionResult = {
  ok: false,
  error: "This payment has changed. Refresh the page to see the latest.",
};

const isExpired = (transfer: { createdAt: Date }) =>
  Date.now() - transfer.createdAt.getTime() > CHARGE_MINUTES * 60_000;

export type ChargeInfo = Pick<Transfer, "id" | "kind" | "status" | "reason" | "createdAt">;

/** The newest payment request: waiting for the customer, or failed. Null when there is none. */
export function chargeState(transfers: ChargeInfo[]) {
  const charge = transfers
    .filter((transfer) => transfer.kind === "CHARGE")
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())[0];
  if (!charge || charge.status === "SUCCESS") return null;
  if (charge.status === "FAILED") {
    return { id: charge.id, state: "failed" as const, reason: charge.reason ?? "The payment did not work." };
  }
  if (isExpired(charge)) {
    return { id: charge.id, state: "failed" as const, reason: "The request on your phone ran out of time." };
  }
  const secondsLeft = Math.ceil(CHARGE_MINUTES * 60 - (Date.now() - charge.createdAt.getTime()) / 1000);
  return { id: charge.id, state: "waiting" as const, reason: null, secondsLeft };
}

/** Locks one payment, so two clicks or two people can't move the same money */
async function lockPayment(tx: Prisma.TransactionClient, paymentId: string) {
  await tx.$queryRaw`SELECT "id" FROM "Payment" WHERE "id" = ${paymentId} FOR UPDATE`;
  const payment = await tx.payment.findUnique({
    where: { id: paymentId },
    include: {
      transfers: { where: { status: "SENT" } },
      job: { select: { status: true, fundi: { select: { phone: true } } } },
      order: { select: { status: true, shop: { select: { phone: true } } } },
    },
  });
  if (!payment) return null;

  // Forget practice transfers that ran out of time. They never moved money, so this is always safe.
  const old = payment.transfers.filter((transfer) => transfer.test && isExpired(transfer));
  if (old.length > 0) {
    await tx.transfer.updateMany({
      where: { id: { in: old.map((transfer) => transfer.id) }, status: "SENT" },
      data: { status: "FAILED", reason: "The request on your phone ran out of time." },
    });
  }
  const state = payment.job?.status ?? payment.order?.status;
  return {
    ...payment,
    moving: payment.transfers.length > old.length,
    finished: state === "COMPLETED" || state === "DELIVERED",
    closed: state === "CANCELLED" || state === "REJECTED",
    receiver: payment.job?.fundi?.phone ?? payment.order?.shop.phone ?? null,
  };
}

/** Asks the customer to pay. In manual mode this only remembers the number. */
export async function startCharge(
  paymentId: string,
  pay: { method: PayMethodValue; phone: string },
): Promise<ActionResult> {
  return prisma.$transaction(async (tx) => {
    const payment = await lockPayment(tx, paymentId);
    if (!payment || payment.status !== "PENDING" || payment.closed) return CHANGED;
    if (payment.moving) return WAITING;

    await tx.payment.update({
      where: { id: payment.id },
      data: { method: pay.method, phone: pay.phone },
    });
    if (paymentMode() === "test") {
      await tx.transfer.create({
        data: { paymentId: payment.id, kind: "CHARGE", amount: payment.amount, ...pay, test: true },
      });
    }
    return { ok: true };
  });
}

/** What each kind of transfer does to the payment when the money has really moved */
const AFTER = {
  CHARGE: { from: "PENDING", to: "HELD" },
  PAYOUT: { from: "HELD", to: "RELEASED" },
  REFUND: { from: "HELD", to: "REFUNDED" },
} as const;

/** The final answer for a transfer. Safe to call twice: only the first answer counts. */
async function settle(transferId: string, success: boolean, reason?: string): Promise<boolean> {
  const done = await prisma.$transaction(async (tx) => {
    const { count } = await tx.transfer.updateMany({
      where: { id: transferId, status: "SENT" },
      data: success ? { status: "SUCCESS" } : { status: "FAILED", reason },
    });
    if (count === 0) return null;
    const transfer = await tx.transfer.findUniqueOrThrow({ where: { id: transferId }, include: { payment: true } });
    if (success && transfer.kind === "CHARGE" && transfer.payment.kind === "MEMBERSHIP") {
      // A fundi's monthly fee: KoFi keeps it, and the fundi gets one more month
      const { count: paid } = await tx.payment.updateMany({
        where: { id: transfer.paymentId, status: "PENDING" },
        data: { status: "RELEASED" },
      });
      if (paid > 0 && transfer.payment.userId) await addPaidMonth(tx, transfer.payment.userId);
      return { ...transfer, kind: "MEMBERSHIP" as const };
    }
    if (success) {
      const { from, to } = AFTER[transfer.kind];
      await tx.payment.updateMany({
        where: { id: transfer.paymentId, status: from },
        data: { status: to },
      });
    }
    return transfer;
  });
  if (!done) return false;

  // Paid after the work was already finished: the fundi or shop gets it straight away
  if (success && done.kind === "CHARGE") await sendMoney(done.paymentId, "PAYOUT");
  return true;
}

/** The customer's answer on the pretend phone (test mode only) */
export async function answerTestCharge(
  transferId: string,
  userId: string,
  approve: boolean,
): Promise<ActionResult> {
  if (paymentMode() !== "test") return CHANGED;
  const transfer = await prisma.transfer.findFirst({
    where: {
      id: transferId,
      kind: "CHARGE",
      status: "SENT",
      test: true,
      payment: { userId, status: "PENDING" },
    },
    include: { payment: { include: { order: { select: { status: true } } } } },
  });
  if (!transfer || transfer.payment.order?.status === "REJECTED") return CHANGED;
  if (isExpired(transfer)) {
    return { ok: false, error: "This request ran out of time. Please try again." };
  }
  const saved = await settle(transfer.id, approve, "You declined the request.");
  return saved ? { ok: true } : CHANGED;
}

/**
 * Pays the fundi or shop after the code, or gives the customer their money back.
 * Does nothing unless KoFi really holds the money and the job or order allows it.
 */
export async function sendMoney(paymentId: string, kind: "PAYOUT" | "REFUND"): Promise<ActionResult> {
  if (paymentMode() !== "test") return CHANGED;

  const result = await prisma.$transaction(async (tx) => {
    const payment = await lockPayment(tx, paymentId);
    if (!payment || payment.status !== "HELD" || payment.moving) return CHANGED;
    if (kind === "PAYOUT" ? !payment.finished : !payment.closed) return CHANGED;

    const phone = kind === "PAYOUT" ? payment.receiver : payment.phone;
    if (!phone) {
      return { ok: false as const, error: "There is no phone number. Send the money by hand and record it." };
    }
    const transfer = await tx.transfer.create({
      data: {
        paymentId: payment.id,
        kind,
        amount: payment.amount,
        method: /^\+2507[23]/.test(phone) ? "AIRTEL_MONEY" : "MOMO",
        phone,
        test: true,
      },
    });
    return { ok: true as const, transfer };
  });
  if (!result.ok || !("transfer" in result)) return result;

  // Practice numbers that end in 0000 always fail, to try out the "send again" button
  const works = !result.transfer.phone.endsWith("0000");
  await settle(result.transfer.id, works, "The number could not receive the money.");
  return works ? { ok: true } : { ok: false, error: "The number could not receive the money." };
}

/** After a correct code. Never blocks finishing the job: staff can send the money again. */
export async function payOutAfterCode(target: { jobId: string } | { orderId: string }) {
  if (paymentMode() === "manual") {
    await prisma.payment.updateMany({ where: { ...target, status: "HELD" }, data: { status: "RELEASED" } });
    return;
  }
  const payments = await prisma.payment.findMany({ where: { ...target, status: "HELD" }, select: { id: true } });
  for (const { id } of payments) {
    try {
      await sendMoney(id, "PAYOUT");
    } catch (error) {
      console.error("[KoFi] Payout failed, send it again in Admin > Payments:", id, error);
    }
  }
}

/** Staff moved the money themselves. Not possible while a transfer is on its way. */
export async function recordByHand(
  paymentId: string,
  move: { from: "PENDING" | "HELD"; to: "HELD" | "RELEASED" | "REFUNDED" },
): Promise<ActionResult> {
  return prisma.$transaction(async (tx) => {
    const payment = await lockPayment(tx, paymentId);
    if (!payment || payment.status !== move.from) return CHANGED;
    if (payment.moving) {
      return { ok: false, error: "A payment request is still open. Wait 3 minutes, then refresh." };
    }
    if (move.to === "RELEASED" && !payment.finished) return CHANGED;
    if (move.to === "REFUNDED" && !payment.closed) return CHANGED;
    await tx.payment.update({ where: { id: payment.id }, data: { status: move.to } });
    return { ok: true };
  });
}

/** Staff collected a fundi's monthly fee themselves (cash, or MoMo to KoFi's own number) */
export async function recordFeeByHand(fundiId: string): Promise<ActionResult> {
  return prisma.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT "id" FROM "FundiProfile" WHERE "id" = ${fundiId} FOR UPDATE`;
    const fundi = await tx.fundiProfile.findUnique({ where: { id: fundiId } });
    if (!fundi?.userId || fundi.status !== "APPROVED") return CHANGED;
    const open = await tx.payment.findFirst({
      where: { userId: fundi.userId, kind: "MEMBERSHIP", status: "PENDING" },
      include: { transfers: { where: { status: "SENT" } } },
    });
    if (open && open.transfers.length > 0) {
      return { ok: false, error: "A payment request is still open. Wait 3 minutes, then refresh." };
    }
    if (open) {
      await tx.payment.update({ where: { id: open.id }, data: { status: "RELEASED" } });
    } else {
      await tx.payment.create({
        data: { kind: "MEMBERSHIP", userId: fundi.userId, amount: FUNDI_FEE, method: "MOMO", phone: fundi.phone, status: "RELEASED" },
      });
    }
    await addPaidMonth(tx, fundi.userId);
    return { ok: true };
  });
}
