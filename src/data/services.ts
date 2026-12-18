export const categories = [
  "Plumbing",
  "Electrical",
  "Painting",
  "Tiling",
] as const;

export type Category = (typeof categories)[number];

export type Service = {
  slug: string;
  title: string;
  category: Category;
  description: string;
  price: number; // in RWF
  duration: string;
};

// SAMPLE DATA: prices are placeholders.
// Replace them with the client's real prices before launch.
export const services: Service[] = [
  {
    slug: "fix-leaking-tap",
    title: "Fix a leaking tap",
    category: "Plumbing",
    description: "Repair or replace a dripping tap.",
    price: 8000,
    duration: "About 1 hour",
  },
  {
    slug: "unblock-drain",
    title: "Unblock a drain",
    category: "Plumbing",
    description: "Sinks, showers and floor drains.",
    price: 10000,
    duration: "About 1 hour",
  },
  {
    slug: "fix-toilet",
    title: "Fix a toilet",
    category: "Plumbing",
    description: "Flush, leaks or a running cistern.",
    price: 12000,
    duration: "1–2 hours",
  },
  {
    slug: "install-socket",
    title: "Install a socket",
    category: "Electrical",
    description: "Add or replace a wall socket.",
    price: 10000,
    duration: "About 1 hour",
  },
  {
    slug: "install-light",
    title: "Install a light",
    category: "Electrical",
    description: "Ceiling lights, bulb holders and switches.",
    price: 9000,
    duration: "About 1 hour",
  },
  {
    slug: "fix-power-fault",
    title: "Find a power fault",
    category: "Electrical",
    description: "When a room or socket has no power.",
    price: 15000,
    duration: "1–2 hours",
  },
  {
    slug: "paint-room",
    title: "Paint a room",
    category: "Painting",
    description: "Walls of one room, up to 4 x 4 m.",
    price: 35000,
    duration: "1 day",
  },
  {
    slug: "paint-gate",
    title: "Paint a gate",
    category: "Painting",
    description: "Metal gate, with rust protection.",
    price: 25000,
    duration: "Half a day",
  },
  {
    slug: "replace-tiles",
    title: "Replace broken tiles",
    category: "Tiling",
    description: "Up to 5 floor or wall tiles.",
    price: 15000,
    duration: "2–3 hours",
  },
  {
    slug: "regrout-bathroom",
    title: "Regrout a bathroom",
    category: "Tiling",
    description: "Clean and refill old grout lines.",
    price: 30000,
    duration: "1 day",
  },
];

export function formatRwf(amount: number) {
  // \u00a0 keeps "RWF" and the number on one line
  return `RWF\u00a0${amount.toLocaleString("en-US")}`;
}