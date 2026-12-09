// Shared KoFi types. The database tables will copy these later.

export const AREAS = [
  "Gikondo",
  "Gisozi",
  "Kacyiru",
  "Kanombe",
  "Kicukiro",
  "Kimihurura",
  "Kimironko",
  "Nyamirambo",
  "Nyarutarama",
  "Remera",
] as const;

export type Area = (typeof AREAS)[number];

export type PayMethod = "MoMo" | "Airtel Money";

/* ---------- Fundis ---------- */

export type Fundi = {
  id: string;
  name: string;
  phone: string;
  skills: string[];
  areas: Area[];
  experience: string;
  workType: "solo" | "team";
  teamSize?: number; // only for team leaders
  verified: boolean;
  rating: number; // 0–5
  jobsDone: number;
  badges: string[];
  cooperative?: string;
};

/* ---------- Shops & products ---------- */

export type MaterialCategory = "Paint" | "Plumbing" | "Electrical" | "Tiles";

export type Shop = {
  id: string;
  name: string;
  location: Area;
  deliversTo: Area[];
  deliveryFee: number; // RWF
  deliveryTime: string;
  phone: string;
  verified: boolean;
};

export type Product = {
  id: string;
  shopId: string;
  name: string;
  category: MaterialCategory;
  unit: string;
  price: number; // RWF
  inStock: boolean;
};

/* ---------- Jobs & quotes ---------- */

export type JobStatus =
  | "requested" // waiting for a fundi
  | "quoted" // fundis sent offers
  | "assigned" // fundi confirmed
  | "in_progress"
  | "completed" // customer confirmed with code
  | "cancelled";

export type Job = {
  id: string;
  kind: "quick_fix" | "quote";
  title: string;
  customerName: string;
  customerPhone: string;
  area: Area;
  address?: string;
  date: string; // YYYY-MM-DD
  slot: "Morning" | "Afternoon" | "Evening";
  note?: string;
  status: JobStatus;
  fundiId?: string;
  price?: number; // RWF, fixed price or accepted quote
  completionCode: string; // customer gives this to the fundi when done
  rating?: number;
};

export type QuoteMaterial = { name: string; quantity: string };

export type Quote = {
  id: string;
  jobId: string;
  fundiId: string;
  amount: number; // RWF, labour only
  days: number;
  message: string;
  materials: QuoteMaterial[];
  status: "sent" | "accepted" | "declined";
};

/* ---------- Material orders ---------- */

export type OrderStatus =
  | "placed"
  | "confirmed" // shop has the items
  | "out_for_delivery"
  | "delivered" // confirmed with delivery code
  | "rejected";

export type OrderItem = { productId: string; quantity: number };

export type MaterialOrder = {
  id: string;
  jobId?: string;
  customerName: string;
  shopId: string;
  area: Area;
  address?: string;
  deliveryDate: string;
  deliverySlot: "Morning" | "Afternoon" | "Evening";
  items: OrderItem[];
  deliveryFee: number;
  status: OrderStatus;
  deliveryCode: string;
};

/* ---------- Payments ---------- */

export type PaymentStatus =
  | "pending" // customer hasn't paid yet
  | "held" // KoFi holds the money
  | "released" // paid out to fundi or shop
  | "refunded";

export type Payment = {
  id: string;
  kind: "job" | "materials";
  refId: string; // job id or order id
  amount: number;
  method: PayMethod;
  status: PaymentStatus;
  date: string;
};