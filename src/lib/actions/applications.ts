"use server";

import { prisma } from "@/lib/prisma";
import {
  type ActionResult,
  DELIVERY_TIMES,
  EXPERIENCE,
  SKILLS,
  isArea,
  isOneOf,
  toRwandaPhone,
} from "@/lib/validation";

/* ---------- Join as a fundi ---------- */

export type FundiApplicationInput = {
  name: string;
  phone: string;
  skills: string[];
  areas: string[];
  experience: string;
  workType: "SOLO" | "TEAM";
  teamSize?: number;
  cooperative?: string;
};

export async function applyAsFundi(
  input: FundiApplicationInput,
): Promise<ActionResult> {
  const name = input.name.trim();
  if (name.length < 3) return { ok: false, error: "Enter your full name." };

  const phone = toRwandaPhone(input.phone);
  if (!phone) {
    return { ok: false, error: "Enter a valid MTN or Airtel number." };
  }

  const skills = input.skills.filter((skill) => isOneOf(SKILLS, skill));
  if (skills.length === 0) {
    return { ok: false, error: "Choose at least one skill." };
  }

  const areas = input.areas.filter(isArea);
  if (areas.length === 0) {
    return { ok: false, error: "Choose at least one area where you work." };
  }

  if (!isOneOf(EXPERIENCE, input.experience)) {
    return { ok: false, error: "Choose your experience." };
  }

  const isTeam = input.workType === "TEAM";
  const teamSize = isTeam ? Number(input.teamSize) : undefined;
  if (isTeam && (!teamSize || teamSize < 2 || teamSize > 50)) {
    return { ok: false, error: "Enter your team size (2 to 50 people)." };
  }

  const existing = await prisma.fundiProfile.findUnique({ where: { phone } });
  if (existing) {
    return {
      ok: false,
      error: "This number has already applied. We will contact you soon.",
    };
  }

  await prisma.fundiProfile.create({
    data: {
      name,
      phone,
      skills,
      areas,
      experience: input.experience,
      workType: isTeam ? "TEAM" : "SOLO",
      teamSize,
      cooperative: input.cooperative?.trim() || undefined,
      badges: [],
      verified: false,
      status: "PENDING",
    },
  });

  return { ok: true };
}

/* ---------- Become a partner shop ---------- */

export type PartnerApplicationInput = {
  shopName: string;
  ownerName: string;
  phone: string;
  location: string;
  address: string;
  deliversTo: string[];
  deliveryFee: number;
  deliveryTime: string;
};

export async function applyAsPartner(
  input: PartnerApplicationInput,
): Promise<ActionResult> {
  const shopName = input.shopName.trim();
  if (shopName.length < 2) return { ok: false, error: "Enter the shop name." };

  const ownerName = input.ownerName.trim();
  if (ownerName.length < 3) {
    return { ok: false, error: "Enter the owner's full name." };
  }

  const phone = toRwandaPhone(input.phone);
  if (!phone) {
    return { ok: false, error: "Enter a valid MTN or Airtel number." };
  }

  if (!isArea(input.location)) {
    return { ok: false, error: "Choose where the shop is." };
  }

  const address = input.address.trim();
  if (address.length < 5) {
    return { ok: false, error: "Add the shop's street address." };
  }

  const deliversTo = input.deliversTo.filter(isArea);
  if (deliversTo.length === 0) {
    return { ok: false, error: "Choose at least one delivery area." };
  }

  const deliveryFee = Math.round(Number(input.deliveryFee));
  if (!Number.isFinite(deliveryFee) || deliveryFee < 0 || deliveryFee > 50000) {
    return { ok: false, error: "Enter a delivery fee between 0 and 50,000 RWF." };
  }

  if (!isOneOf(DELIVERY_TIMES, input.deliveryTime)) {
    return { ok: false, error: "Choose how fast you deliver." };
  }

  const existing = await prisma.shop.findUnique({ where: { phone } });
  if (existing) {
    return {
      ok: false,
      error: "This number has already applied. We will contact you soon.",
    };
  }

  await prisma.shop.create({
    data: {
      name: shopName,
      ownerName,
      phone,
      location: input.location,
      address,
      deliversTo,
      deliveryFee,
      deliveryTime: input.deliveryTime,
      verified: false,
      status: "PENDING",
    },
  });

  return { ok: true };
}