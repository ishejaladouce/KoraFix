/**
 * KoFi clean-up: removes ALL data so you can enter the real data.
 *
 *   npx tsx scripts/clean-sample-data.ts
 *
 * It deletes every service, fundi, shop, product, job, quote, order, payment,
 * review and user. Only the admin with ADMIN_PHONE (in .env) stays.
 *
 * The laptop and the live site share one database, so this empties BOTH.
 * It can't be undone. Run it once, after testing and BEFORE adding real data.
 * It shows what it will delete first, and does nothing until you type DELETE.
 */
import "dotenv/config";
import { createInterface } from "node:readline/promises";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const CONFIRM_WORD = "DELETE";

/** "+250 78 111 2233", "0781112233" or "781112233" -> "+250781112233" */
function cleanPhone(phone: string) {
  const compact = phone.replace(/[\s()-]/g, "");
  return compact.startsWith("+") ? compact : `+250${compact.slice(-9)}`;
}

function stop(message: string): never {
  console.error(`\n✋ ${message}\nNothing was deleted.\n`);
  process.exit(1);
}

async function main() {
  const { DATABASE_URL, ADMIN_PHONE } = process.env;
  if (!DATABASE_URL) stop("DATABASE_URL is missing in .env.");
  if (!ADMIN_PHONE?.trim()) stop("ADMIN_PHONE is missing in .env, so I can't tell which account to keep.");

  const prisma = new PrismaClient({
    adapter: new PrismaPg({ connectionString: DATABASE_URL }),
  });

  try {
    // 1. Never continue without an admin to keep: nobody could log in afterwards
    const admin = await prisma.user.findUnique({ where: { phoneNumber: cleanPhone(ADMIN_PHONE) } });
    if (!admin) stop("No account uses the ADMIN_PHONE number. Log in once with it, then try again.");
    if (admin.role !== "ADMIN") stop("The account with ADMIN_PHONE is not an admin.");

    // 2. Show what will go
    const notAdmin = { id: { not: admin.id } };
    console.log("\nThis will delete, on the laptop AND on the live site:\n");
    console.table({
      Services: await prisma.service.count(),
      Fundis: await prisma.fundiProfile.count(),
      Shops: await prisma.shop.count(),
      Products: await prisma.product.count(),
      "Jobs (with their reviews)": await prisma.job.count(),
      Quotes: await prisma.quote.count(),
      Orders: await prisma.materialOrder.count(),
      Payments: await prisma.payment.count(),
      "Users (not you)": await prisma.user.count({ where: notAdmin }),
    });
    console.log(`Your admin account "${admin.name}" stays.\n`);

    // 3. Ask
    const prompt = createInterface({ input: process.stdin, output: process.stdout });
    const answer = await prompt.question(`This can't be undone. Type ${CONFIRM_WORD} to continue: `);
    prompt.close();
    if (answer.trim() !== CONFIRM_WORD) stop("You did not confirm.");

    // 4. Delete everything together: if one step fails, nothing changes
    await prisma.$transaction([
      prisma.transfer.deleteMany(),
      prisma.payment.deleteMany(),
      prisma.orderItem.deleteMany(),
      prisma.materialOrder.deleteMany(),
      prisma.quote.deleteMany(),
      prisma.job.deleteMany(),
      prisma.product.deleteMany(),
      prisma.shop.deleteMany(),
      prisma.fundiProfile.deleteMany(),
      prisma.service.deleteMany(),
      prisma.verification.deleteMany(),
      prisma.user.deleteMany({ where: notAdmin }), // their log-ins go with them
    ]);

    console.log("\n✅ KoFi is clean. Log in as admin and add your first service.\n");
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error("\nSomething went wrong. Nothing was deleted.\n");
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
