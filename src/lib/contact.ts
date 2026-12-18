export const WHATSAPP_NUMBER = "+47 486 18 637";
export const PHONE_DISPLAY = "+47 486 18 637";
export const EMAIL = "hello@kofi.rw";
export const SITE_URL = "https://kora-fix.vercel.app";

// WhatsApp links only work with digits: no "+" and no spaces
export const WHATSAPP_LINK = `https://wa.me/${WHATSAPP_NUMBER.replace(/\D/g, "")}?text=${encodeURIComponent(
  "Hello KoFi, I need help with a repair at home.",
)}`;

export const PHONE_LINK = `tel:${PHONE_DISPLAY.replace(/\s/g, "")}`;
