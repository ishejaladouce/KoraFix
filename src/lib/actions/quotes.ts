"use server";

import { randomInt } from "node:crypto";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import {
  type ActionResult,
  QUOTE_CATEGORIES,
  isArea,
  isOneOf,
  isSlot,
  parseFutureDate,
} from "@/lib/validation";

export type QuoteRequestInput = {
  category: string;
  title: string;
  description: string;
  area: string;
  address: string;
  date: string;
  slot: string;
  name?: string;
};

export async function createQuoteRequest(
  input: QuoteRequestInput,
): Promise<ActionResult> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, error: "Please log in to ask for a quote." };

  if (!isOneOf(QUOTE_CATEGORIES, input.category)) {
    return { ok: false, error: "Choose the type of work." };
  }

  const title = input.title.trim();
  if (title.length < 3 || title.length > 80) {
    return { ok: false, error: "Give the job a short title (3 to 80 letters)." };
  }

  const description = input.description.trim();
  if (description.length < 10) {
    return { ok: false, error: "Describe the problem in a few more words." };
  }

  if (!isArea(input.area)) return { ok: false, error: "Choose your area." };

  const address = input.address.trim();
  if (address.length < 5) {
    return { ok: false, error: "Add your street or house details." };
  }

  const date = parseFutureDate(input.date);
  if (!date) return { ok: false, error: "Choose today or a later date." };

  if (!isSlot(input.slot)) return { ok: false, error: "Choose a time of day." };

  // New accounts only have their phone number as a name
  let name = user.name;
  if (name.startsWith("+")) {
    const newName = input.name?.trim() ?? "";
    if (newName.length < 2) return { ok: false, error: "Tell us your name." };
    await prisma.user.update({
      where: { id: user.id },
      data: { name: newName },
    });
    name = newName;
  }

  await prisma.job.create({
    data: {
      kind: "QUOTE",
      status: "REQUESTED",
      title,
      category: input.category,
      note: description.slice(0, 1000),
      customerId: user.id,
      customerName: name,
      customerPhone: user.phone,
      area: input.area,
      address,
      date,
      slot: input.slot,
      completionCode: String(randomInt(1000, 10000)),
    },
  });

  return { ok: true };
}