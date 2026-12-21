/*
  Demo log-in for presentations: one tap opens a demo account, no code needed.

  On the laptop it is on. On the live site it is off, unless DEMO_LOGIN=true is set on Vercel.
  Turn it off after the presentation: while it is on, anyone with the link can open these accounts.
  The accounts themselves are made by scripts/demo-data.ts. Real accounts can never be opened this way.
*/
export const DEMO_ACCOUNTS = [
  { role: "CUSTOMER", phone: "+250780000101", name: "Aline Uwase" },
  { role: "FUNDI", phone: "+250780000102", name: "Jean Bosco Habimana" },
  { role: "SHOP", phone: "+250780000103", name: "Amahoro Hardware" },
  { role: "ADMIN", phone: "+250780000104", name: "KoFi Demo Admin" },
] as const;

export type DemoRole = (typeof DEMO_ACCOUNTS)[number]["role"];

export const demoLoginOn = () =>
  process.env.NODE_ENV !== "production" || process.env.DEMO_LOGIN === "true";
