import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
};

/**
 * "require" already means full certificate checks in our database driver.
 * Saying so explicitly keeps it that way and removes a warning in the logs.
 */
const connectionString = process.env.DATABASE_URL!.replace(
  /([?&]sslmode=)(?:prefer|require|verify-ca)(?=&|$)/,
  "$1verify-full",
);

function createPrismaClient() {
  const adapter = new PrismaPg({
    connectionString,
  });
  return new PrismaClient({ adapter });
}

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
