"use client";

import { MessageCircle } from "lucide-react";
import { WHATSAPP_LINK } from "@/lib/contact";
import { usePath, useT } from "@/i18n/client";

// On phones these pages need the space for their own buttons
const QUIET_ON_PHONE = ["/materials", "/fundi", "/shop", "/login", "/signup"];

/** Appears by itself once there is a phone number in src/lib/contact.ts */
export function WhatsAppButton() {
  const t = useT();
  const pathname = usePath();

  if (!WHATSAPP_LINK || pathname.startsWith("/admin")) return null;

  const quiet = QUIET_ON_PHONE.some((path) => pathname.startsWith(path));

  return (
    <a
      href={WHATSAPP_LINK}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={t("Chat with KoFi on WhatsApp")}
      className={`fixed right-4 bottom-4 z-40 h-14 w-14 items-center justify-center rounded-full bg-fg text-bg shadow-lift ring-4 ring-bg/40 transition hover:scale-105 md:right-8 md:bottom-8 ${
        quiet ? "hidden lg:flex" : "flex"
      }`}
    >
      <MessageCircle className="h-6 w-6" strokeWidth={1.75} aria-hidden="true" />
    </a>
  );
}
