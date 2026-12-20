import type { JobStatus, OrderStatus, PaymentStatus, PayMethod, TimeSlot } from "@/generated/prisma/enums";
import type { T } from "@/i18n/create-t";
import { firstName, formatPhone, formatRwf, isPastDay } from "@/lib/format";
import { type ChargeInfo, chargeState, paymentMode } from "@/lib/payments";
import { SLOT_LABEL } from "@/lib/status";

/*
  What is happening now, and what each person does next.
  The customer, the fundi and the shop all get their sentence from this file,
  so they can never read two different stories. Server only.
*/
export type Step = {
  key: string; // changes when something happened, then the open page shows a message
  mood: "act" | "problem" | "wait" | "busy" | "done";
  title: string;
  text: string;
};

type PaymentInfo = {
  status: PaymentStatus;
  amount: number;
  phone?: string | null;
  method?: PayMethod;
  transfers: ChargeInfo[];
};

export type PayStage =
  | "unpaid" // nothing asked yet
  | "asked" // the request is on the customer's phone
  | "failed" // declined, or out of time
  | "collect" // staff will collect the money by hand
  | "held"
  | "sending" // the code was right, the money is on its way to the fundi or shop
  | "paid"
  | "refunding"
  | "refunded"
  | "free"; // cancelled before any money moved

const FINISHED = ["COMPLETED", "DELIVERED"];
const CLOSED = ["CANCELLED", "REJECTED"];

/** Where the money is, in one word */
export function payStage(payment: PaymentInfo | undefined, status: JobStatus | OrderStatus): PayStage {
  if (payment?.status === "RELEASED") return "paid";
  if (payment?.status === "REFUNDED") return "refunded";
  if (payment?.status === "HELD") {
    return CLOSED.includes(status) ? "refunding" : FINISHED.includes(status) ? "sending" : "held";
  }
  if (CLOSED.includes(status)) return "free";
  if (!payment) return "unpaid";
  if (paymentMode() === "manual") return payment.phone ? "collect" : "unpaid";
  const charge = chargeState(payment.transfers);
  return charge ? (charge.state === "waiting" ? "asked" : "failed") : "unpaid";
}

/** The steps before KoFi has the money. The same words for jobs and orders. */
function payFirst(t: T, stage: PayStage, payment: PaymentInfo | undefined, amount: number, why: string) {
  const money = formatRwf(amount);
  const phone = payment?.phone ? formatPhone(payment.phone) : "";
  switch (stage) {
    case "unpaid":
      return { mood: "act", title: t("Pay {}", money), text: why } as const;
    case "asked":
      return {
        mood: "act",
        title: t("Approve the payment on your phone"),
        text: t("We sent a request for {} to {}. It works for 3 minutes.", money, phone),
      } as const;
    case "failed": {
      const reason = chargeState(payment?.transfers ?? [])?.reason ?? "The payment did not work.";
      return {
        mood: "problem",
        title: t("The payment did not go through"),
        text: t("{} Nothing was paid. Try again, or use another number.", t.say(reason)),
      } as const;
    }
    case "collect":
      return {
        mood: "wait",
        title: t("Keep your phone near you"),
        text: t("KoFi contacts you on {} to collect {}. We never ask for your PIN.", phone, money),
      } as const;
    default:
      return null;
  }
}

type CustomerJob = {
  kind: "QUICK_FIX" | "QUOTE";
  status: JobStatus;
  area: string;
  date: Date;
  slot: TimeSlot;
  price: number | null;
  fundi: { name: string } | null;
  quotes: { status: string }[];
  payments: PaymentInfo[];
};

export function customerJobStep(t: T, job: CustomerJob): Step | null {
  const payment = job.payments[0];
  const stage = payStage(payment, job.status);
  const fundi = firstName(job.fundi?.name ?? t("your fundi"));
  const when = `${t.day(job.date)}, ${t.say(SLOT_LABEL[job.slot]).toLowerCase()}`;
  const key = `${job.status} ${stage}`;

  if (job.status === "CANCELLED") return null;
  if (job.status === "REQUESTED" || job.status === "QUOTED") {
    const offers = job.quotes.filter((quote) => quote.status === "SENT").length;
    if (offers > 0) {
      return {
        key: `quotes ${offers}`,
        mood: "act",
        title: t("Choose your fundi"),
        text: t("Compare the prices below and accept the one you like."),
      };
    }
    return job.kind === "QUOTE"
      ? {
          key,
          mood: "wait",
          title: t("Waiting for prices"),
          text: t("Verified fundis in {} can see your request. Their prices will appear here.", job.area),
        }
      : {
          key,
          mood: "wait",
          title: t("Finding your fundi"),
          text: t("Verified fundis in {} can see your job. The first one to accept will appear here.", job.area),
        };
  }
  if (!job.price) return null;

  const done = job.status === "COMPLETED";
  const first = payFirst(
    t, stage, payment, payment?.amount ?? job.price,
    done
      ? t("The work is done. Pay now, and KoFi passes the money on to {}.", fundi)
      : t("{} is your fundi. KoFi holds your money until the job is done.", fundi),
  );
  if (first) return { key, ...first };

  if (stage === "sending") {
    return {
      key, mood: "busy", title: t("Your code is right"),
      text: t("KoFi is sending the money to {}. You don't have to do anything.", fundi),
    };
  }
  if (stage === "paid") {
    return {
      key, mood: "done", title: t("Job done. {} is paid.", fundi),
      text: t("Last step: tell others how it went."),
    };
  }
  if (stage !== "held") return null;
  return job.status === "IN_PROGRESS"
    ? {
        key, mood: "act", title: t("Check the work, then give your code"),
        text: t("Happy? Give {} the completion code. Only then do we pay them.", fundi),
      }
    : {
        key, mood: "done", title: t("Paid. KoFi holds your money."),
        text: isPastDay(job.date)
          ? t("Call {} to agree on a new day.", fundi)
          : t("{} comes on {}. You don't have to do anything until then.", fundi, when),
      };
}

type CustomerOrder = {
  status: OrderStatus;
  deliveryDate: Date;
  deliverySlot: TimeSlot;
  shop: { name: string };
  payments: PaymentInfo[];
};

export function customerOrderStep(t: T, order: CustomerOrder): Step | null {
  const payment = order.payments[0];
  if (!payment) return null;
  const stage = payStage(payment, order.status);
  const money = formatRwf(payment.amount);
  const phone = payment.phone ? formatPhone(payment.phone) : t("your number");
  const when = `${t.day(order.deliveryDate)}, ${t.say(SLOT_LABEL[order.deliverySlot]).toLowerCase()}`;
  const key = `${order.status} ${stage}`;

  const first = payFirst(
    t, stage, payment, payment.amount,
    order.status === "DELIVERED"
      ? t("Your order has arrived. Pay now, and KoFi passes the money on to the shop.")
      : t("KoFi holds your money until everything has arrived."),
  );
  if (first) return { key, ...first };

  switch (stage) {
    case "free":
      return {
        key, mood: "wait", title: t("You have not been charged"),
        text: t("{} doesn't have everything you need right now. Try another shop.", order.shop.name),
      };
    case "refunding":
      return {
        key, mood: "busy", title: t("Your refund is on its way"),
        text: t("KoFi sends {} back to {}. You see it here when it is done.", money, phone),
      };
    case "refunded":
      return {
        key, mood: "done", title: t("Your money is back"),
        text: t("We sent {} to {}. You can order from another shop.", money, phone),
      };
    case "sending":
      return {
        key, mood: "busy", title: t("Your code is right"),
        text: t("KoFi is sending the money to the shop. You don't have to do anything."),
      };
    case "paid":
      return {
        key, mood: "done", title: t("Order complete"),
        text: t("Everything arrived and the shop is paid. Nothing more to do."),
      };
  }
  if (order.status === "OUT_FOR_DELIVERY") {
    return {
      key, mood: "act", title: t("Check your items, then give your code"),
      text: t("Is everything there? Give the driver your delivery code. Only then do we pay the shop."),
    };
  }
  return order.status === "CONFIRMED"
    ? {
        key, mood: "wait", title: t("The shop is preparing your order"),
        text: t("It comes on {}. Keep your delivery code ready.", when),
      }
    : {
        key, mood: "done", title: t("Paid. KoFi holds your money."),
        text: t("Next, {} confirms your order. You don't have to do anything.", order.shop.name),
      };
}

type FundiJob = {
  status: JobStatus;
  date: Date;
  slot: TimeSlot;
  price: number | null;
  payments: PaymentInfo[];
};

export function fundiJobStep(t: T, job: FundiJob): Step {
  const stage = payStage(job.payments[0], job.status);
  const money = formatRwf(job.payments[0]?.amount ?? job.price ?? 0);
  const when = `${t.day(job.date)}, ${t.say(SLOT_LABEL[job.slot]).toLowerCase()}`;
  const key = `${job.status} ${stage}`;

  if (stage === "paid") {
    return { key, mood: "done", title: t("You are paid"), text: t("KoFi sent {} to your phone.", money) };
  }
  if (stage === "sending") {
    return {
      key, mood: "busy", title: t("Your money is on its way"),
      text: t("KoFi is sending {} to your phone. You don't have to do anything.", money),
    };
  }
  if (stage === "held") {
    return job.status === "IN_PROGRESS"
      ? {
          key, mood: "act", title: t("Finish the work, then ask for the code"),
          text: t("The customer gives you 4 digits when they are happy. Then we send you {}.", money),
        }
      : {
          key, mood: "act", title: t("The customer has paid. You can go."),
          text: isPastDay(job.date)
            ? t("Call the customer to agree on a new day. Press Start job when you begin.")
            : t("Be there on {}. Press Start job when you begin.", when),
        };
  }
  if (stage === "asked") {
    return {
      key, mood: "busy", title: t("The customer is paying now"),
      text: t("Please wait a moment. You see it here when the money arrives."),
    };
  }
  return job.status === "COMPLETED"
    ? {
        key, mood: "wait", title: t("Waiting for the customer to pay"),
        text: t("As soon as they pay, we send {} to your phone.", money),
      }
    : {
        key, mood: "wait", title: t("The customer has not paid yet"),
        text: t("Wait before you start. You see it here when the money arrives."),
      };
}

export function shopOrderStep(t: T, order: { status: OrderStatus; payments: PaymentInfo[] }): Step | null {
  const payment = order.payments[0];
  const stage = payStage(payment, order.status);
  const money = formatRwf(payment?.amount ?? 0);
  const key = `${order.status} ${stage}`;

  if (order.status === "REJECTED") return null;
  if (stage === "paid") {
    return { key, mood: "done", title: t("You are paid"), text: t("KoFi sent {} to your phone.", money) };
  }
  if (stage === "sending") {
    return {
      key, mood: "busy", title: t("Your money is on its way"),
      text: t("KoFi is sending {} to your phone. You don't have to do anything.", money),
    };
  }
  if (stage === "held") {
    if (order.status === "PLACED") {
      return {
        key, mood: "act", title: t("Paid. Now confirm the order."),
        text: t("Check that you have every item, then press Confirm order."),
      };
    }
    return order.status === "CONFIRMED"
      ? {
          key, mood: "act", title: t("Prepare the items and send them"),
          text: t("Press Driver has left when the order is on the road."),
        }
      : {
          key, mood: "act", title: t("Ask for the delivery code"),
          text: t("The customer gives the driver 4 digits. Type them here and we send you {}.", money),
        };
  }
  if (stage === "asked") {
    return {
      key, mood: "busy", title: t("The customer is paying now"),
      text: t("Please wait a moment. You see it here when the money arrives."),
    };
  }
  return order.status === "DELIVERED"
    ? {
        key, mood: "wait", title: t("Waiting for the customer to pay"),
        text: t("As soon as they pay, we send {} to your phone.", money),
      }
    : {
        key, mood: "wait", title: t("The customer has not paid yet"),
        text: t("Wait before you send anything. You see it here when the money arrives."),
      };
}
