-- Fundis pay a monthly fee. Adds a payment type and a "paid until" date. No data is changed or removed.
ALTER TYPE "PaymentKind" ADD VALUE 'MEMBERSHIP';
ALTER TABLE "FundiProfile" ADD COLUMN "paidUntil" TIMESTAMP(3);
