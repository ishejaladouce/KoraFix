/*
  TODO (Ladouce): put the client's Rwandan number here, for example "+250 788 123 456".
  While it is empty, the site shows only the email address. As soon as you fill it in,
  the phone number and the WhatsApp buttons appear everywhere by themselves.
*/
export const PHONE: string = "";

export const EMAIL = "hello@kofi.rw";
export const CITY = "Kigali, Rwanda";
export const HOURS = "Every day, 8:00–18:00";
export const SITE_URL = "https://kora-fix.vercel.app";

/*
  TODO (Ladouce): paste the links to the client's pages, like "https://instagram.com/kofi".
  An icon without a link is shown in grey and can't be clicked.
*/
export const SOCIALS: { name: "Instagram" | "Facebook" | "X"; href: string }[] = [
  { name: "Instagram", href: "" },
  { name: "Facebook", href: "" },
  { name: "X", href: "" },
];

// WhatsApp and phone links only work with digits: no spaces
const digits = PHONE.replace(/\D/g, "");

export const PHONE_LINK = digits ? `tel:+${digits}` : null;

export const WHATSAPP_LINK = digits
  ? `https://wa.me/${digits}?text=${encodeURIComponent("Hello KoFi, I need help with a repair at home.")}`
  : null;
