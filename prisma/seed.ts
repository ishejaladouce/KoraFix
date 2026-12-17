import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { services } from "../src/data/services";
import {
  fundis,
  jobs,
  orders,
  payments,
  products,
  quotes,
  shops,
} from "../src/data/sample";

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }),
});

/* ---------- Small helpers ---------- */

// "+250 78 111 2233" -> "+250781112233"
const cleanPhone = (phone: string) => phone.replace(/\s+/g, "");

// Placeholder email for phone-only accounts
const phoneEmail = (phone: string) =>
  `${cleanPhone(phone).replace("+", "")}@phone.kofi.local`;

// "2026-12-11" -> Date
const day = (date: string) => new Date(`${date}T00:00:00.000Z`);

/* ---------- Turn sample values into database values ---------- */

type WorkType = "SOLO" | "TEAM";
type JobKind = "QUICK_FIX" | "QUOTE";
type TimeSlot = "MORNING" | "AFTERNOON" | "EVENING";
type JobStatus =
  | "REQUESTED"
  | "QUOTED"
  | "ASSIGNED"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "CANCELLED";
type QuoteStatus = "SENT" | "ACCEPTED" | "DECLINED";
type OrderStatus =
  | "PLACED"
  | "CONFIRMED"
  | "OUT_FOR_DELIVERY"
  | "DELIVERED"
  | "REJECTED";
type PaymentStatus = "PENDING" | "HELD" | "RELEASED" | "REFUNDED";
type PayMethod = "MOMO" | "AIRTEL_MONEY";

const toWorkType = (value: string) => value.toUpperCase() as WorkType;
const toJobKind = (value: string) => value.toUpperCase() as JobKind;
const toSlot = (value: string) => value.toUpperCase() as TimeSlot;
const toJobStatus = (value: string) => value.toUpperCase() as JobStatus;
const toQuoteStatus = (value: string) => value.toUpperCase() as QuoteStatus;
const toOrderStatus = (value: string) => value.toUpperCase() as OrderStatus;
const toPaymentStatus = (value: string) => value.toUpperCase() as PaymentStatus;
const toPayMethod = (value: string): PayMethod =>
  value === "MoMo" ? "MOMO" : "AIRTEL_MONEY";

async function main() {
  console.log("Clearing old data...");
  await prisma.payment.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.materialOrder.deleteMany();
  await prisma.quote.deleteMany();
  await prisma.job.deleteMany();
  await prisma.product.deleteMany();
  await prisma.shop.deleteMany();
  await prisma.fundiProfile.deleteMany();
  await prisma.service.deleteMany();
  await prisma.session.deleteMany();
  await prisma.account.deleteMany();
  await prisma.user.deleteMany();

  /* ---------- Services ---------- */
  console.log("Adding services...");
  for (const service of services) {
    await prisma.service.create({
      data: {
        slug: service.slug,
        title: service.title,
        category: service.category,
        description: service.description,
        price: service.price,
        duration: service.duration,
      },
    });
  }

  /* ---------- Customers (from the sample jobs) ---------- */
  console.log("Adding customers...");
  const customerIds = new Map<string, string>(); // name -> user id
  for (const job of jobs) {
    if (customerIds.has(job.customerName)) continue;
    const user = await prisma.user.create({
      data: {
        name: job.customerName,
        phoneNumber: cleanPhone(job.customerPhone),
        phoneNumberVerified: true,
        email: phoneEmail(job.customerPhone),
        role: "CUSTOMER",
      },
    });
    customerIds.set(job.customerName, user.id);
  }

  /* ---------- Fundis (each with a log-in account) ---------- */
  console.log("Adding fundis...");
  for (const fundi of fundis) {
    const user = await prisma.user.create({
      data: {
        name: fundi.name,
        phoneNumber: cleanPhone(fundi.phone),
        phoneNumberVerified: true,
        email: phoneEmail(fundi.phone),
        role: "FUNDI",
      },
    });
    await prisma.fundiProfile.create({
      data: {
        id: fundi.id,
        userId: user.id,
        name: fundi.name,
        phone: cleanPhone(fundi.phone),
        skills: fundi.skills,
        areas: [...fundi.areas],
        experience: fundi.experience,
        workType: toWorkType(fundi.workType),
        teamSize: fundi.teamSize,
        cooperative: fundi.cooperative,
        badges: fundi.badges,
        verified: fundi.verified,
        status: fundi.verified ? "APPROVED" : "PENDING",
        rating: fundi.rating,
        jobsDone: fundi.jobsDone,
      },
    });
  }

  /* ---------- Shops (each with an owner account) and products ---------- */
  console.log("Adding shops and products...");
  for (const shop of shops) {
    const owner = await prisma.user.create({
      data: {
        name: shop.name,
        phoneNumber: cleanPhone(shop.phone),
        phoneNumberVerified: true,
        email: phoneEmail(shop.phone),
        role: "SHOP",
      },
    });
    await prisma.shop.create({
      data: {
        id: shop.id,
        ownerId: owner.id,
        name: shop.name,
        phone: cleanPhone(shop.phone),
        location: shop.location,
        deliversTo: [...shop.deliversTo],
        deliveryFee: shop.deliveryFee,
        deliveryTime: shop.deliveryTime,
        verified: shop.verified,
        status: shop.verified ? "APPROVED" : "PENDING",
      },
    });
  }

  for (const product of products) {
    await prisma.product.create({
      data: {
        id: product.id,
        shopId: product.shopId,
        name: product.name,
        category: product.category,
        unit: product.unit,
        price: product.price,
        inStock: product.inStock,
      },
    });
  }

  /* ---------- Jobs and quotes ---------- */
  console.log("Adding jobs and quotes...");
  const allServices = await prisma.service.findMany();
  for (const job of jobs) {
    const service = allServices.find((s) => s.title === job.title);
    await prisma.job.create({
      data: {
        id: job.id,
        kind: toJobKind(job.kind),
        title: job.title,
        category: service?.category,
        status: toJobStatus(job.status),
        customerId: customerIds.get(job.customerName)!,
        customerName: job.customerName,
        customerPhone: cleanPhone(job.customerPhone),
        serviceId: service?.id,
        fundiId: job.fundiId,
        area: job.area,
        address: job.address,
        date: day(job.date),
        slot: toSlot(job.slot),
        note: job.note,
        price: job.price,
        completionCode: job.completionCode,
        rating: job.rating,
      },
    });
  }

  for (const quote of quotes) {
    await prisma.quote.create({
      data: {
        id: quote.id,
        jobId: quote.jobId,
        fundiId: quote.fundiId,
        amount: quote.amount,
        days: quote.days,
        message: quote.message,
        materials: quote.materials,
        status: toQuoteStatus(quote.status),
      },
    });
  }

  /* ---------- Material orders ---------- */
  console.log("Adding material orders...");
  for (const order of orders) {
    await prisma.materialOrder.create({
      data: {
        id: order.id,
        jobId: order.jobId,
        customerId: customerIds.get(order.customerName)!,
        customerName: order.customerName,
        shopId: order.shopId,
        area: order.area,
        address: order.address,
        deliveryDate: day(order.deliveryDate),
        deliverySlot: toSlot(order.deliverySlot),
        deliveryFee: order.deliveryFee,
        status: toOrderStatus(order.status),
        deliveryCode: order.deliveryCode,
        items: {
          create: order.items.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
            price: products.find((p) => p.id === item.productId)?.price ?? 0,
          })),
        },
      },
    });
  }

  /* ---------- Payments ---------- */
  console.log("Adding payments...");
  for (const payment of payments) {
    const isJob = payment.kind === "job";
    const customerName = isJob
      ? jobs.find((j) => j.id === payment.refId)?.customerName
      : orders.find((o) => o.id === payment.refId)?.customerName;

    await prisma.payment.create({
      data: {
        id: payment.id,
        kind: isJob ? "JOB" : "MATERIALS",
        userId: customerName ? customerIds.get(customerName) : undefined,
        jobId: isJob ? payment.refId : undefined,
        orderId: isJob ? undefined : payment.refId,
        amount: payment.amount,
        method: toPayMethod(payment.method),
        status: toPaymentStatus(payment.status),
        createdAt: day(payment.date),
      },
    });
  }

  /* ---------- Admin ---------- */
  const adminPhone = process.env.ADMIN_PHONE;
  if (adminPhone) {
    await prisma.user.create({
      data: {
        name: "KoFi Admin",
        phoneNumber: cleanPhone(adminPhone),
        phoneNumberVerified: true,
        email: phoneEmail(adminPhone),
        role: "ADMIN",
      },
    });
    console.log("Admin account added.");
  } else {
    console.log("No ADMIN_PHONE in .env, so no admin account was added.");
  }

  console.log("Seed finished ✅");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });