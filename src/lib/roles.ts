export type Role = "CUSTOMER" | "FUNDI" | "SHOP" | "ADMIN";

// Where each role lands after logging in
export const HOME_FOR_ROLE: Record<Role, string> = {
  CUSTOMER: "/account",
  FUNDI: "/fundi",
  SHOP: "/shop",
  ADMIN: "/admin",
};