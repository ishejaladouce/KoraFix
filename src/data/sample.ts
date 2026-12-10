// SAMPLE DATA: fictional people, shops and prices for building the pages.
// The backend will replace all of this with real data.

import type {
  Area,
  Fundi,
  Job,
  MaterialOrder,
  Payment,
  Product,
  Quote,
  Shop,
} from "@/lib/types";

export const fundis: Fundi[] = [
  {
    id: "f1",
    name: "Jean Bosco Habimana",
    phone: "+250 78 111 2233",
    skills: ["Plumbing"],
    areas: ["Kimironko", "Remera", "Kacyiru"],
    experience: "5+ years",
    workType: "solo",
    verified: true,
    rating: 4.8,
    jobsDone: 42,
    badges: ["Verified ID", "TVET Plumbing"],
  },
  {
    id: "f2",
    name: "Eric Niyonzima",
    phone: "+250 72 444 5566",
    skills: ["Electrical"],
    areas: ["Kicukiro", "Gikondo", "Kanombe"],
    experience: "3–5 years",
    workType: "solo",
    verified: true,
    rating: 4.6,
    jobsDone: 27,
    badges: ["Verified ID"],
  },
  {
    id: "f3",
    name: "Claudine Uwase",
    phone: "+250 79 777 8899",
    skills: ["Painting", "Masonry"],
    areas: ["Nyarutarama", "Kimihurura", "Kacyiru", "Remera"],
    experience: "5+ years",
    workType: "team",
    teamSize: 4,
    verified: true,
    rating: 4.9,
    jobsDone: 31,
    badges: ["Verified ID", "Team leader"],
    cooperative: "Abanyamwuga Cooperative",
  },
  {
    id: "f4",
    name: "Patrick Mugisha",
    phone: "+250 73 222 1100",
    skills: ["Tiling"],
    areas: ["Nyamirambo", "Gisozi"],
    experience: "1–3 years",
    workType: "solo",
    verified: false, // still being checked
    rating: 0,
    jobsDone: 0,
    badges: [],
  },
];

export const shops: Shop[] = [
  {
    id: "s1",
    name: "Amahoro Hardware",
    location: "Kimironko",
    deliversTo: ["Kimironko", "Remera", "Kacyiru", "Nyarutarama", "Gisozi"],
    deliveryFee: 2000,
    deliveryTime: "Same day",
    phone: "+250 78 555 0101",
    verified: true,
  },
  {
    id: "s2",
    name: "Umucyo Paint Centre",
    location: "Kicukiro",
    deliversTo: ["Kicukiro", "Gikondo", "Kanombe", "Nyamirambo", "Kimihurura"],
    deliveryFee: 2500,
    deliveryTime: "Next day",
    phone: "+250 72 555 0202",
    verified: true,
  },
];

export const products: Product[] = [
  { id: "p1", shopId: "s1", name: "Interior wall paint", category: "Paint", unit: "20 L bucket", price: 45000, inStock: true },
  { id: "p2", shopId: "s1", name: "Kitchen tap", category: "Plumbing", unit: "1 piece", price: 15000, inStock: true },
  { id: "p3", shopId: "s1", name: "PVC water pipe", category: "Plumbing", unit: "3 m length", price: 4500, inStock: true },
  { id: "p4", shopId: "s1", name: "Double wall socket", category: "Electrical", unit: "1 piece", price: 3500, inStock: true },
  { id: "p5", shopId: "s1", name: "Floor tiles 60 x 60", category: "Tiles", unit: "Box (1.44 m²)", price: 18000, inStock: false },
  { id: "p6", shopId: "s1", name: "Tile adhesive", category: "Tiles", unit: "25 kg bag", price: 11000, inStock: true },
  { id: "p7", shopId: "s2", name: "Interior wall paint", category: "Paint", unit: "20 L bucket", price: 43000, inStock: true },
  { id: "p8", shopId: "s2", name: "Exterior wall paint", category: "Paint", unit: "20 L bucket", price: 60000, inStock: true },
  { id: "p9", shopId: "s2", name: "Wall primer", category: "Paint", unit: "4 L tin", price: 12000, inStock: true },
  { id: "p10", shopId: "s2", name: "Copper cable 2.5 mm", category: "Electrical", unit: "10 m roll", price: 9000, inStock: true },
  { id: "p11", shopId: "s2", name: "LED bulbs", category: "Electrical", unit: "Pack of 4", price: 5000, inStock: true },
  { id: "p12", shopId: "s2", name: "Tile grout", category: "Tiles", unit: "5 kg bag", price: 5500, inStock: true },
];

export const jobs: Job[] = [
  {
    id: "j1",
    kind: "quick_fix",
    title: "Fix a leaking tap",
    customerName: "Isheja Ladouce",
    customerPhone: "+250 78 900 1122",
    area: "Kimironko",
    address: "KG 11 Ave, blue gate",
    date: "2026-12-11",
    slot: "Morning",
    status: "assigned",
    fundiId: "f1",
    price: 8000,
    completionCode: "4821",
  },
  {
    id: "j2",
    kind: "quote",
    title: "Repaint living room and two bedrooms",
    customerName: "Isheja Ladouce",
    customerPhone: "+250 78 900 1122",
    area: "Kimironko",
    date: "2026-12-14",
    slot: "Morning",
    note: "Some cracks on the walls.",
    status: "quoted",
    completionCode: "7390",
  },
  {
    id: "j3",
    kind: "quick_fix",
    title: "Install a socket",
    customerName: "Kevin Ishimwe",
    customerPhone: "+250 72 300 4455",
    area: "Kicukiro",
    date: "2026-12-05",
    slot: "Afternoon",
    status: "completed",
    fundiId: "f2",
    price: 10000,
    completionCode: "1157",
    rating: 5,
  },
  {
    id: "j4",
    kind: "quick_fix",
    title: "Unblock a drain",
    customerName: "Isheja Ladouce",
    customerPhone: "+250 78 900 1122",
    area: "Kimironko",
    date: "2026-12-02",
    slot: "Afternoon",
    status: "completed",
    fundiId: "f1",
    price: 10000,
    completionCode: "3318",
  },
  {
    id: "j5",
    kind: "quick_fix",
    title: "Fix a toilet",
    customerName: "Grace Uwimana",
    customerPhone: "+250 79 222 3344",
    area: "Remera",
    address: "KG 9 Ave, house 14",
    date: "2026-12-12",
    slot: "Morning",
    note: "The toilet keeps running.",
    status: "requested",
    price: 12000,
    completionCode: "5502",
  },
  {
    id: "j6",
    kind: "quote",
    title: "Replace bathroom pipes",
    customerName: "Olivier Nkurunziza",
    customerPhone: "+250 78 333 9988",
    area: "Kacyiru",
    date: "2026-12-15",
    slot: "Afternoon",
    note: "Old pipes leak under the sink and shower.",
    status: "requested",
    completionCode: "8814",
  },
];

export const quotes: Quote[] = [
  {
    id: "q1",
    jobId: "j2",
    fundiId: "f3",
    amount: 120000,
    days: 3,
    message: "My team of 4 can fill the cracks and paint 2 coats.",
    materials: [
      { name: "Interior wall paint, 20 L", quantity: "3 buckets" },
      { name: "Wall primer, 4 L", quantity: "2 tins" },
    ],
    status: "sent",
  },
  {
    id: "q2",
    jobId: "j2",
    fundiId: "f1",
    amount: 95000,
    days: 5,
    message: "I can do it alone over 5 days.",
    materials: [{ name: "Interior wall paint, 20 L", quantity: "3 buckets" }],
    status: "sent",
  },
];

export const orders: MaterialOrder[] = [
  {
    id: "o1",
    jobId: "j1",
    customerName: "Isheja Ladouce",
    shopId: "s1",
    area: "Kimironko",
    address: "KG 11 Ave, blue gate",
    deliveryDate: "2026-12-10",
    deliverySlot: "Afternoon",
    items: [{ productId: "p2", quantity: 1 }],
    deliveryFee: 2000,
    status: "out_for_delivery",
    deliveryCode: "6604",
  },
  {
    id: "o2",
    customerName: "Grace Uwimana",
    shopId: "s1",
    area: "Remera",
    address: "KG 9 Ave, house 14",
    deliveryDate: "2026-12-11",
    deliverySlot: "Morning",
    items: [
      { productId: "p3", quantity: 4 },
      { productId: "p4", quantity: 2 },
    ],
    deliveryFee: 2000,
    status: "placed",
    deliveryCode: "2290",
  },
  {
    id: "o3",
    customerName: "Olivier Nkurunziza",
    shopId: "s1",
    area: "Kacyiru",
    deliveryDate: "2026-12-06",
    deliverySlot: "Morning",
    items: [{ productId: "p1", quantity: 2 }],
    deliveryFee: 2000,
    status: "delivered",
    deliveryCode: "7731",
  },
];

export const payments: Payment[] = [
  { id: "pay1", kind: "job", refId: "j1", amount: 8000, method: "MoMo", status: "held", date: "2026-12-09" },
  { id: "pay2", kind: "materials", refId: "o1", amount: 17000, method: "MoMo", status: "held", date: "2026-12-09" },
  { id: "pay3", kind: "job", refId: "j3", amount: 10000, method: "Airtel Money", status: "released", date: "2026-12-05" },
  { id: "pay4", kind: "job", refId: "j4", amount: 10000, method: "MoMo", status: "released", date: "2026-12-02" },
  { id: "pay5", kind: "materials", refId: "o2", amount: 27000, method: "MoMo", status: "held", date: "2026-12-10" },
  { id: "pay6", kind: "materials", refId: "o3", amount: 92000, method: "Airtel Money", status: "released", date: "2026-12-06" },
];

/* ---------- Helpers ---------- */

export const getFundi = (id?: string) => fundis.find((fundi) => fundi.id === id);
export const getShop = (id?: string) => shops.find((shop) => shop.id === id);
export const getProduct = (id: string) => products.find((product) => product.id === id);
export const getJob = (id?: string) => jobs.find((job) => job.id === id);

export const shopsForArea = (area: Area) =>
  shops.filter((shop) => shop.verified && shop.deliversTo.includes(area));

export const orderSubtotal = (order: MaterialOrder) =>
  order.items.reduce(
    (sum, item) => sum + (getProduct(item.productId)?.price ?? 0) * item.quantity,
    0,
  );

// Until login works, these pages show these sample users
export const CURRENT_CUSTOMER = "Isheja Ladouce";
export const CURRENT_FUNDI_ID = "f1";
export const CURRENT_SHOP_ID = "s1";