/**
 * KoFi demo data: a clean, complete KoFi for presentations.
 *
 *   npx tsx scripts/demo-data.ts
 *
 * It removes ALL data (services, fundis, shops, products, jobs, quotes, orders,
 * payments, reviews and users). Only the admin with ADMIN_PHONE (in .env) stays.
 * Then it adds the demo: services, verified fundis with finished jobs and real
 * reviews and this month's fee paid, two shops with products, and four demo accounts that open with one tap
 * on the log-in page while DEMO_LOGIN=true (see src/lib/demo.ts).
 *
 * The laptop and the live site share one database, so this changes BOTH.
 * It can't be undone. It shows what it will delete first, and does nothing
 * until you type DEMO. You can run it again before every presentation.
 */
import "dotenv/config";
import { randomInt } from "node:crypto";
import { createInterface } from "node:readline/promises";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { services } from "../src/data/services";
import { DEMO_ACCOUNTS } from "../src/lib/demo";
import { FUNDI_FEE } from "../src/lib/membership";

const CONFIRM_WORD = "DEMO";

/** "+250 78 111 2233", "0781112233" or "781112233" -> "+250781112233" */
function cleanPhone(phone: string) {
  const compact = phone.replace(/[\s()-]/g, "");
  return compact.startsWith("+") ? compact : `+250${compact.slice(-9)}`;
}

function stop(message: string): never {
  console.error(`\n✋ ${message}\nNothing was changed.\n`);
  process.exit(1);
}

const demoPhone = (role: (typeof DEMO_ACCOUNTS)[number]["role"]) =>
  DEMO_ACCOUNTS.find((account) => account.role === role)!.phone;
const email = (phone: string) => `${phone.replace("+", "")}@phone.kofi.local`;
const code = () => String(randomInt(1000, 10000));

/** A day counted from today: -3 is three days ago, 1 is tomorrow */
function day(offset: number) {
  const date = new Date();
  date.setUTCHours(0, 0, 0, 0);
  date.setUTCDate(date.getUTCDate() + offset);
  return date;
}

/* ---------- The demo ---------- */

const FUNDIS = [
  {
    key: "bosco", name: "Jean Bosco Habimana", phone: demoPhone("FUNDI"), skills: ["Plumbing"],
    areas: ["Kicukiro", "Gikondo", "Kimihurura", "Remera"], experience: "5+ years", badges: ["Verified ID", "TVET Plumbing"],
  },
  {
    key: "eric", name: "Eric Mugisha", phone: "+250780000201", skills: ["Electrical"],
    areas: ["Kacyiru", "Kimihurura", "Gisozi", "Remera"], experience: "5+ years", badges: ["Verified ID", "Licensed electrician"],
  },
  {
    key: "claudine", name: "Claudine Mukamana", phone: "+250780000202", skills: ["Painting"],
    areas: ["Kimironko", "Remera", "Nyarutarama", "Kacyiru"], experience: "3–5 years", badges: ["Verified ID"],
  },
  {
    key: "patrick", name: "Patrick Niyonzima", phone: "+250780000203", skills: ["Tiling", "Masonry"],
    areas: ["Nyamirambo", "Gikondo", "Kicukiro"], experience: "5+ years", badges: ["Verified ID", "Team leader"],
    workType: "TEAM" as const, teamSize: 4, cooperative: "Twubake Cooperative",
  },
  {
    key: "emmanuel", name: "Emmanuel Nshimiyimana", phone: "+250780000204", skills: ["Carpentry"],
    areas: ["Gisozi", "Kacyiru", "Kimironko"], experience: "3–5 years", badges: ["Verified ID"],
  },
  {
    key: "diane", name: "Diane Uwimana", phone: "+250780000205", skills: ["Plumbing", "Tiling"],
    areas: ["Kanombe", "Remera", "Kicukiro"], experience: "1–3 years", badges: ["Verified ID"],
  },
  {
    key: "olivier", name: "Olivier Ndayisaba", phone: "+250780000206", skills: ["Painting", "Electrical"],
    areas: ["Nyarutarama", "Kimihurura", "Kacyiru"], experience: "1–3 years", badges: ["Verified ID"],
  },
];

/** Applied, waiting for the admin: to show approving a fundi */
const WAITING_FUNDI = {
  name: "Theogene Habiyaremye", phone: "+250780000207", skills: ["Masonry"],
  areas: ["Kanombe", "Kicukiro"], experience: "3–5 years",
};

const CUSTOMERS = [
  { key: "aline", name: "Aline Uwase", phone: demoPhone("CUSTOMER") },
  { key: "grace", name: "Grace Ingabire", phone: "+250780000301" },
  { key: "samuel", name: "Samuel Kamanzi", phone: "+250780000302" },
  { key: "patience", name: "Patience Umutoni", phone: "+250780000303" },
  { key: "david", name: "David Mugabo", phone: "+250780000304" },
  { key: "chantal", name: "Chantal Uwera", phone: "+250780000305" },
  { key: "kevin", name: "Kevin Iradukunda", phone: "+250780000306" },
];

/** Finished jobs with the customer's review. Quick fixes use a service; the others were quotes. */
const DONE = [
  { fundi: "bosco", customer: "grace", service: "fix-leaking-tap", area: "Kicukiro", ago: 4, rating: 5, review: "Came on time, fixed the tap in 30 minutes and cleaned up after." },
  { fundi: "bosco", customer: "samuel", service: "unblock-drain", area: "Remera", ago: 9, rating: 5, review: "Very professional. He explained what was wrong before starting." },
  { fundi: "bosco", customer: "aline", service: "fix-toilet", area: "Kimihurura", ago: 15, rating: 4, review: "Good work and a fair price. Arrived a little late." },
  { fundi: "bosco", customer: "kevin", service: "fix-leaking-tap", area: "Gikondo", ago: 22, rating: 5, review: null },
  { fundi: "eric", customer: "patience", service: "install-light", area: "Kacyiru", ago: 3, rating: 5, review: "Installed three lights and tested every one. Highly recommend." },
  { fundi: "eric", customer: "david", service: "fix-power-fault", area: "Gisozi", ago: 11, rating: 5, review: "Found the fault fast. Our power is stable again." },
  { fundi: "eric", customer: "chantal", service: "install-socket", area: "Kimihurura", ago: 18, rating: 4, review: "Neat job, no mess." },
  { fundi: "claudine", customer: "grace", service: "paint-room", area: "Kimironko", ago: 6, rating: 5, review: "Straight lines and an even finish. The room looks new." },
  { fundi: "claudine", customer: "kevin", service: "paint-gate", area: "Remera", ago: 20, rating: 5, review: "Our gate looks brand new. Friendly and careful." },
  { fundi: "patrick", customer: "samuel", service: "replace-tiles", area: "Gikondo", ago: 7, rating: 5, review: "His team replaced the broken tiles perfectly. You can't see the difference." },
  { fundi: "patrick", customer: "chantal", title: "Build a small garden wall", category: "Masonry", price: 180000, area: "Kicukiro", ago: 25, rating: 4, review: "Solid wall, finished a day early." },
  { fundi: "emmanuel", customer: "david", title: "Fix a kitchen cupboard door", category: "Carpentry", price: 15000, area: "Gisozi", ago: 5, rating: 5, review: "The door closes properly again. Quick and tidy." },
  { fundi: "emmanuel", customer: "patience", title: "Make shelves for the living room", category: "Carpentry", price: 60000, area: "Kacyiru", ago: 16, rating: 5, review: "Beautiful shelves, exactly what we wanted." },
  { fundi: "diane", customer: "kevin", service: "regrout-bathroom", area: "Kanombe", ago: 8, rating: 5, review: "The bathroom looks clean and fresh. Thank you!" },
  { fundi: "diane", customer: "grace", service: "unblock-drain", area: "Remera", ago: 13, rating: 4, review: null },
  { fundi: "olivier", customer: "chantal", service: "install-light", area: "Nyarutarama", ago: 10, rating: 4, review: "Good work. He also checked our other lights." },
];

const SHOPS = [
  {
    name: "Amahoro Hardware", ownerName: "Jeanne Mukeshimana", phone: demoPhone("SHOP"), location: "Kicukiro",
    address: "KK 15 Rd, near Sonatubes", deliversTo: ["Kicukiro", "Gikondo", "Kimihurura", "Remera", "Kanombe"],
    deliveryFee: 2000, deliveryTime: "Same day",
    products: [
      ["Interior wall paint", "Paint", "20 L bucket", 45000],
      ["Exterior paint", "Paint", "20 L bucket", 52000],
      ["Paint roller set", "Paint", "1 set", 6000],
      ["Kitchen tap", "Plumbing", "1 piece", 15000],
      ["PVC water pipe", "Plumbing", "3 m length", 4500],
      ["Toilet repair kit", "Plumbing", "1 kit", 9000],
      ["Double wall socket", "Electrical", "1 piece", 3500],
      ["LED bulb 12 W", "Electrical", "1 piece", 2500],
      ["Floor tiles 40×40", "Tiles", "1 m²", 11000],
      ["Tile grout", "Tiles", "5 kg bag", 5000],
    ] as const,
  },
  {
    name: "Kigali Build Supplies", ownerName: "Fabrice Nkurunziza", phone: "+250780000401", location: "Kacyiru",
    address: "KG 7 Ave", deliversTo: ["Kacyiru", "Gisozi", "Kimironko", "Nyarutarama", "Remera"],
    deliveryFee: 3000, deliveryTime: "Next day",
    products: [
      ["Hammer", "Tools", "1 piece", 7000],
      ["Measuring tape 5 m", "Tools", "1 piece", 3000],
      ["Electrical cable 2.5 mm", "Electrical", "10 m roll", 12000],
      ["Wall tiles 25×40", "Tiles", "1 m²", 9500],
      ["Water tank tap", "Plumbing", "1 piece", 6500],
    ] as const,
  },
];

async function main() {
  const { DATABASE_URL, ADMIN_PHONE } = process.env;
  if (!DATABASE_URL) stop("DATABASE_URL is missing in .env.");
  if (!ADMIN_PHONE?.trim()) stop("ADMIN_PHONE is missing in .env, so I can't tell which account to keep.");

  const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: DATABASE_URL }) });

  try {
    // 1. Never continue without your admin: nobody could manage KoFi afterwards
    const admin = await prisma.user.findUnique({ where: { phoneNumber: cleanPhone(ADMIN_PHONE) } });
    if (!admin) stop("No account uses the ADMIN_PHONE number. Log in once with it, then try again.");
    if (admin.role !== "ADMIN") stop("The account with ADMIN_PHONE is not an admin.");
    if (DEMO_ACCOUNTS.some((account) => account.phone === admin.phoneNumber)) stop("ADMIN_PHONE is one of the demo numbers.");

    // 2. Show what will go
    const notAdmin = { id: { not: admin.id } };
    console.log("\nThis will delete, on the laptop AND on the live site:\n");
    console.table({
      Services: await prisma.service.count(),
      Fundis: await prisma.fundiProfile.count(),
      Shops: await prisma.shop.count(),
      Products: await prisma.product.count(),
      "Jobs (with their reviews)": await prisma.job.count(),
      Orders: await prisma.materialOrder.count(),
      Payments: await prisma.payment.count(),
      "Users (not you)": await prisma.user.count({ where: notAdmin }),
    });
    console.log(`Your admin account "${admin.name}" stays. Then the demo data is added.\n`);

    // 3. Ask
    const prompt = createInterface({ input: process.stdin, output: process.stdout });
    const answer = await prompt.question(`This can't be undone. Type ${CONFIRM_WORD} to continue: `);
    prompt.close();
    if (answer.trim() !== CONFIRM_WORD) stop("You did not confirm.");

    // 4. Everything in one go: if one step fails, nothing changes
    console.log("\nWorking, this takes about a minute...");
    await prisma.$transaction(
      async (tx) => {
        await tx.transfer.deleteMany();
        await tx.payment.deleteMany();
        await tx.orderItem.deleteMany();
        await tx.materialOrder.deleteMany();
        await tx.quote.deleteMany();
        await tx.job.deleteMany();
        await tx.product.deleteMany();
        await tx.shop.deleteMany();
        await tx.fundiProfile.deleteMany();
        await tx.service.deleteMany();
        await tx.verification.deleteMany();
        await tx.user.deleteMany({ where: notAdmin }); // their log-ins go with them

        const user = (name: string, phone: string, role: "CUSTOMER" | "FUNDI" | "SHOP" | "ADMIN") =>
          tx.user.create({ data: { name, phoneNumber: phone, phoneNumberVerified: true, email: email(phone), role } });

        // Services
        const serviceIds = new Map<string, { id: string; title: string; category: string; price: number }>();
        for (const { slug, title, category, description, price, duration } of services) {
          const row = await tx.service.create({ data: { slug, title, category, description, price, duration } });
          serviceIds.set(slug, row);
        }

        // People
        await user("KoFi Demo Admin", demoPhone("ADMIN"), "ADMIN");
        const customers = new Map<string, { id: string; name: string; phone: string }>();
        for (const customer of CUSTOMERS) {
          const row = await user(customer.name, customer.phone, "CUSTOMER");
          customers.set(customer.key, { id: row.id, name: customer.name, phone: customer.phone });
        }

        // Fundis, with the numbers that match their finished jobs
        const fundis = new Map<string, string>();
        for (const fundi of FUNDIS) {
          const done = DONE.filter((job) => job.fundi === fundi.key);
          const rated = done.filter((job) => job.rating);
          const owner = await user(fundi.name, fundi.phone, "FUNDI");
          const row = await tx.fundiProfile.create({
            data: {
              userId: owner.id, name: fundi.name, phone: fundi.phone, skills: fundi.skills, areas: fundi.areas,
              experience: fundi.experience, badges: fundi.badges, workType: fundi.workType ?? "SOLO",
              teamSize: fundi.teamSize, cooperative: fundi.cooperative, verified: true, status: "APPROVED",
              jobsDone: done.length,
              rating: rated.length ? rated.reduce((sum, job) => sum + job.rating, 0) / rated.length : 0,
              paidUntil: day(20), // this month's fee is paid (src/lib/membership.ts)
            },
          });
          await tx.payment.create({
            data: {
              kind: "MEMBERSHIP", userId: owner.id, amount: FUNDI_FEE, method: "MOMO", phone: fundi.phone, status: "RELEASED",
              createdAt: day(-10),
              transfers: { create: { kind: "CHARGE", status: "SUCCESS", amount: FUNDI_FEE, method: "MOMO", phone: fundi.phone, test: true } },
            },
          });
          fundis.set(fundi.key, row.id);
        }
        await tx.fundiProfile.create({ data: { ...WAITING_FUNDI, workType: "SOLO", badges: [], status: "PENDING" } });

        // Finished jobs, paid and paid out, with reviews
        for (const job of DONE) {
          const customer = customers.get(job.customer)!;
          const service = job.service ? serviceIds.get(job.service)! : null;
          const price = service?.price ?? job.price!;
          const date = day(-job.ago);
          await tx.job.create({
            data: {
              kind: service ? "QUICK_FIX" : "QUOTE", title: service?.title ?? job.title!,
              category: service?.category ?? job.category, status: "COMPLETED",
              customerId: customer.id, customerName: customer.name, customerPhone: customer.phone,
              serviceId: service?.id, fundiId: fundis.get(job.fundi), area: job.area, address: "House number shared with the fundi",
              date, slot: "MORNING", price, completionCode: code(),
              rating: job.rating, review: job.review, reviewedAt: day(-job.ago + 1),
              createdAt: day(-job.ago - 1),
              payments: {
                create: {
                  kind: "JOB", userId: customer.id, amount: price, method: "MOMO", phone: customer.phone, status: "RELEASED",
                  transfers: {
                    create: [
                      { kind: "CHARGE", status: "SUCCESS", amount: price, method: "MOMO", phone: customer.phone, test: true },
                      { kind: "PAYOUT", status: "SUCCESS", amount: price, method: "MOMO", phone: FUNDIS.find((f) => f.key === job.fundi)!.phone, test: true },
                    ],
                  },
                },
              },
            },
          });
        }

        // Live examples for the presentation
        const aline = customers.get("aline")!;
        const samuel = customers.get("samuel")!;
        const drain = serviceIds.get("unblock-drain")!;
        const toilet = serviceIds.get("fix-toilet")!;
        // Aline -> Jean Bosco accepted, waiting for her payment (customer pays, fundi starts, code finishes it)
        await tx.job.create({
          data: {
            kind: "QUICK_FIX", title: drain.title, category: drain.category, status: "ASSIGNED",
            customerId: aline.id, customerName: aline.name, customerPhone: aline.phone, serviceId: drain.id,
            fundiId: fundis.get("bosco"), area: "Kimihurura", address: "KG 9 Ave, house 12, blue gate",
            date: day(1), slot: "MORNING", price: drain.price, completionCode: code(),
            note: "The kitchen sink drains very slowly.",
          },
        });
        // Aline asked for a quote, two fundis answered (compare and accept)
        await tx.job.create({
          data: {
            kind: "QUOTE", title: "Repaint the living room and fix small wall cracks", category: "Painting", status: "QUOTED",
            customerId: aline.id, customerName: aline.name, customerPhone: aline.phone,
            area: "Kimihurura", address: "KG 9 Ave, house 12, blue gate", date: day(3), slot: "MORNING", completionCode: code(),
            note: "About 20 m² of wall. Two small cracks near the window.",
            quotes: {
              create: [
                { fundiId: fundis.get("claudine")!, amount: 65000, days: 2, message: "Fill the cracks, two coats of paint, I bring my own tools.", materials: [{ name: "Interior wall paint", quantity: "1 bucket, 20 L" }, { name: "Wall filler", quantity: "1 kg" }] },
                { fundiId: fundis.get("olivier")!, amount: 58000, days: 2, message: "Crack repair and two coats. Paint not included.", materials: [] },
              ],
            },
          },
        });
        // New work waiting for Jean Bosco: a quick fix to accept and a quote to send
        await tx.job.create({
          data: {
            kind: "QUICK_FIX", title: toilet.title, category: toilet.category, status: "REQUESTED",
            customerId: samuel.id, customerName: samuel.name, customerPhone: samuel.phone, serviceId: toilet.id,
            area: "Remera", address: "KG 11 Ave, house 4", date: day(2), slot: "AFTERNOON", price: toilet.price, completionCode: code(),
            note: "The toilet keeps running after flushing.",
          },
        });
        await tx.job.create({
          data: {
            kind: "QUOTE", title: "Replace the pipes to the water tank", category: "Plumbing", status: "REQUESTED",
            customerId: customers.get("patience")!.id, customerName: "Patience Umutoni", customerPhone: customers.get("patience")!.phone,
            area: "Kicukiro", address: "KK 31 St, house 7", date: day(4), slot: "MORNING", completionCode: code(),
            note: "Old metal pipes are rusty and leak at the joints. About 6 metres.",
          },
        });

        // Shops and products
        for (const shop of SHOPS) {
          const owner = await user(shop.name, shop.phone, "SHOP");
          const { products, ...details } = shop;
          const row = await tx.shop.create({
            data: {
              ...details, ownerId: owner.id, verified: true, status: "APPROVED",
              products: { create: products.map(([name, category, unit, price]) => ({ name, category, unit, price })) },
            },
            include: { products: true },
          });
          if (shop.phone !== demoPhone("SHOP")) continue;

          // Aline's paid order, waiting for the shop to confirm (shop confirms, delivers, code finishes it)
          const pick = (name: string) => row.products.find((product) => product.name === name)!;
          const items = [
            { product: pick("Interior wall paint"), quantity: 1 },
            { product: pick("Paint roller set"), quantity: 2 },
          ];
          const total = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0) + shop.deliveryFee;
          await tx.materialOrder.create({
            data: {
              customerId: aline.id, customerName: aline.name, shopId: row.id, area: "Kimihurura",
              address: "KG 9 Ave, house 12, blue gate", deliveryDate: day(1), deliverySlot: "AFTERNOON",
              deliveryFee: shop.deliveryFee, status: "PLACED", deliveryCode: code(),
              items: { create: items.map((item) => ({ productId: item.product.id, quantity: item.quantity, price: item.product.price })) },
              payments: {
                create: {
                  kind: "MATERIALS", userId: aline.id, amount: total, method: "MOMO", phone: aline.phone, status: "HELD",
                  transfers: { create: { kind: "CHARGE", status: "SUCCESS", amount: total, method: "MOMO", phone: aline.phone, test: true } },
                },
              },
            },
          });
          // An earlier order that was delivered
          const pipe = pick("PVC water pipe");
          const before = pipe.price * 3 + shop.deliveryFee;
          await tx.materialOrder.create({
            data: {
              customerId: customers.get("grace")!.id, customerName: "Grace Ingabire", shopId: row.id, area: "Kicukiro",
              address: "KK 20 Ave, house 3", deliveryDate: day(-5), deliverySlot: "MORNING", deliveryFee: shop.deliveryFee,
              status: "DELIVERED", deliveryCode: code(), createdAt: day(-6),
              items: { create: { productId: pipe.id, quantity: 3, price: pipe.price } },
              payments: {
                create: {
                  kind: "MATERIALS", userId: customers.get("grace")!.id, amount: before, method: "AIRTEL_MONEY",
                  phone: "+250730000301", status: "RELEASED",
                  transfers: {
                    create: [
                      { kind: "CHARGE", status: "SUCCESS", amount: before, method: "AIRTEL_MONEY", phone: "+250730000301", test: true },
                      { kind: "PAYOUT", status: "SUCCESS", amount: before, method: "MOMO", phone: shop.phone, test: true },
                    ],
                  },
                },
              },
            },
          });
        }
      },
      { timeout: 180_000, maxWait: 30_000 },
    );

    console.log("\n✅ The demo is ready. On the log-in page, tap Customer, Fundi, Shop or Admin.");
    console.log("   On the live site this needs DEMO_LOGIN=true on Vercel. Turn it off after the presentation.\n");
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error("\nSomething went wrong. Nothing was changed.\n");
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
