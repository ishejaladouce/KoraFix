import { prisma } from "@/lib/prisma";

const MAX_TRIES = 5;

/**
 * Completion and delivery codes have 4 digits, so we limit guesses:
 * 5 tries every 15 minutes. Saved in the database, so it works on every server.
 */
export async function mayTryCode(key: string): Promise<boolean> {
  const id = `code-tries:${key}`;
  const rows = await prisma.$queryRaw<{ value: string }[]>`
    INSERT INTO "verification" ("id", "identifier", "value", "expiresAt", "updatedAt")
    VALUES (${id}, ${id}, '1', (now() AT TIME ZONE 'UTC') + interval '15 minutes', (now() AT TIME ZONE 'UTC'))
    ON CONFLICT ("id") DO UPDATE SET
      "value" = CASE
        WHEN "verification"."expiresAt" < (now() AT TIME ZONE 'UTC') THEN '1'
        ELSE ("verification"."value"::int + 1)::text
      END,
      "expiresAt" = CASE
        WHEN "verification"."expiresAt" < (now() AT TIME ZONE 'UTC')
          THEN (now() AT TIME ZONE 'UTC') + interval '15 minutes'
        ELSE "verification"."expiresAt"
      END,
      "updatedAt" = (now() AT TIME ZONE 'UTC')
    RETURNING "value"`;
  return Number(rows[0]?.value ?? 1) <= MAX_TRIES;
}

export const TOO_MANY_TRIES = "Too many wrong codes. Please wait 15 minutes and try again.";
