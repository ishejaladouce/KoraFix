export type Role = "CUSTOMER" | "FUNDI" | "SHOP" | "ADMIN";

// Where each role lands after logging in
export const HOME_FOR_ROLE: Record<Role, string> = {
  CUSTOMER: "/account",
  FUNDI: "/fundi",
  SHOP: "/shop",
  ADMIN: "/admin",
};

const EVERYONE: Role[] = ["CUSTOMER", "FUNDI", "SHOP", "ADMIN"];

/*
  Who may open which part of the website. Everything else is public.
  src/proxy.ts checks this first, and every page and action checks it again.
  Fundis, shops and staff can also book for their own home, so /account is for everyone.
*/
export const PRIVATE_PAGES: { path: string; roles: Role[] }[] = [
  { path: "/admin", roles: ["ADMIN"] },
  { path: "/fundi", roles: ["FUNDI"] },
  { path: "/shop", roles: ["SHOP"] },
  { path: "/account", roles: EVERYONE },
  { path: "/orders", roles: EVERYONE },
  { path: "/quote", roles: EVERYONE },
  { path: "/welcome", roles: EVERYONE },
  { path: "/application", roles: EVERYONE },
  { path: "/no-access", roles: EVERYONE },
];

/** The rule for a page, or undefined when it is public. "/fundis" is not "/fundi". */
export const ruleFor = (path: string) =>
  PRIVATE_PAGES.find((rule) => path === rule.path || path.startsWith(`${rule.path}/`));
