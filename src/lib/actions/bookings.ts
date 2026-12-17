"use server";

import { randomInt } from "node:crypto";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AREAS } from "@/lib/types";

const SLOTS = ["MORNING", "AFTERNOON", "EVENING"] as const;
type Slot = (typeof SLOTS)[number];

export type BookingInput = {
  slug: string;
  date: string; // YYYY-MM-DD
  slot: string;
  area: string;
  address: string;
  note?: string;
  name?: string; // only asked when we don't know the person's name yet
};

export type ActionResult = { ok: true } | { ok: false; error: string };

export async function createBooking(input: BookingInput): Promise<ActionResult> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    return { ok: false, error: "Please log in to book." };
  }

  // Date: today (Kigali time) or later
  const date = new Date(`${input.date}T00:00:00.000Z`);
  const todayKigali = new Date(Date.now() + 2 * 60 * 60 * 1000);
  todayKigali.setUTCHours(0, 0, 0, 0);
  if (Number.isNaN(date.getTime()) || date < todayKigali) {
    return { ok: false, error: "Choose today or a later date." };
  }

  if (!SLOTS.includes(input.slot as Slot)) {
    return { ok: false, error: "Choose a time of day." };
  }

  if (!(AREAS as readonly string[]).includes(input.area)) {
    return { ok: false, error: "Choose your area." };
  }

  const address = input.address.trim();
  if (address.length < 5) {
    return {
      ok: false,
      error: "Add your street or house details so the fundi can find you.",
    };
  }

  const note = input.note?.trim().slice(0, 500) || undefined;

  // New accounts only have their phone number as a name
  let name = session.user.name;
  if (name.startsWith("+")) {
    const newName = input.name?.trim() ?? "";
    if (newName.length < 2) {
      return { ok: false, error: "Tell us your name." };
    }
    await prisma.user.update({
      where: { id: session.user.id },
      data: { name: newName },
    });
    name = newName;
  }

  const service = await prisma.service.findUnique({
    where: { slug: input.slug },
  });
  if (!service || !service.active) {
    return { ok: false, error: "This service is not available right now." };
  }

  const phone =
    (session.user as { phoneNumber?: string | null }).phoneNumber ?? "";

  await prisma.job.create({
    data: {
      kind: "QUICK_FIX",
      status: "REQUESTED",
      title: service.title,
      category: service.category,
      customerId: session.user.id,
      customerName: name,
      customerPhone: phone,
      serviceId: service.id,
      area: input.area,
      address,
      date,
      slot: input.slot as Slot,
      note,
      price: service.price,
      completionCode: String(randomInt(1000, 10000)),
    },
  });

  return { ok: true };
}