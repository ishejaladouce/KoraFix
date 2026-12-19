import type {
  ApplicationStatus,
  JobStatus,
  OrderStatus,
  PaymentStatus,
  PayMethod,
  Role,
  TimeSlot,
} from "@/generated/prisma/enums";

export const JOB_LABEL: Record<JobStatus, string> = {
  REQUESTED: "Finding a fundi",
  QUOTED: "Quotes ready",
  ASSIGNED: "Fundi confirmed",
  IN_PROGRESS: "In progress",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
};

export const ORDER_LABEL: Record<OrderStatus, string> = {
  PLACED: "Order placed",
  CONFIRMED: "Shop confirmed",
  OUT_FOR_DELIVERY: "Out for delivery",
  DELIVERED: "Delivered",
  REJECTED: "Not accepted",
};

export const PAYMENT_LABEL: Record<PaymentStatus, string> = {
  PENDING: "Waiting for payment",
  HELD: "Held by KoFi",
  RELEASED: "Paid out",
  REFUNDED: "Refunded",
};

export const APPLICATION_LABEL: Record<ApplicationStatus, string> = {
  PENDING: "Waiting",
  APPROVED: "Approved",
  REJECTED: "Rejected",
};

export const METHOD_LABEL: Record<PayMethod, string> = {
  MOMO: "MTN MoMo",
  AIRTEL_MONEY: "Airtel Money",
};

export const SLOT_LABEL: Record<TimeSlot, string> = {
  MORNING: "Morning",
  AFTERNOON: "Afternoon",
  EVENING: "Evening",
};

export type Tone = "solid" | "soft" | "outline" | "muted";

export const JOB_TONE: Record<JobStatus, Tone> = {
  REQUESTED: "outline",
  QUOTED: "soft",
  ASSIGNED: "soft",
  IN_PROGRESS: "soft",
  COMPLETED: "solid",
  CANCELLED: "muted",
};

export const ORDER_TONE: Record<OrderStatus, Tone> = {
  PLACED: "outline",
  CONFIRMED: "soft",
  OUT_FOR_DELIVERY: "soft",
  DELIVERED: "solid",
  REJECTED: "muted",
};

export const PAYMENT_TONE: Record<PaymentStatus, Tone> = {
  PENDING: "outline",
  HELD: "soft",
  RELEASED: "solid",
  REFUNDED: "muted",
};

export const ROLE_LABEL: Record<Role, string> = {
  CUSTOMER: "Customer",
  FUNDI: "Fundi",
  SHOP: "Shop",
  ADMIN: "KoFi staff",
};
