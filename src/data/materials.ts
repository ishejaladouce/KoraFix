export const materialCategories = ["Paint", "Plumbing", "Electrical", "Tiles"] as const;

export type MaterialCategory = (typeof materialCategories)[number];

export type Material = {
  id: string;
  name: string;
  category: MaterialCategory;
  unit: string;
  shop: string;
  price: number; // in RWF
};

// SAMPLE DATA: products, shops and prices are placeholders.
// Replace them with the partner shops' real catalogue before launch.
export const materials: Material[] = [
  { id: "interior-paint", name: "Interior wall paint", category: "Paint", unit: "20 L bucket", shop: "Partner paint shop", price: 45000 },
  { id: "exterior-paint", name: "Exterior wall paint", category: "Paint", unit: "20 L bucket", shop: "Partner paint shop", price: 60000 },
  { id: "primer", name: "Wall primer", category: "Paint", unit: "4 L tin", shop: "Partner paint shop", price: 12000 },
  { id: "pvc-pipe", name: "PVC water pipe", category: "Plumbing", unit: "3 m length", shop: "Partner hardware shop", price: 4500 },
  { id: "kitchen-tap", name: "Kitchen tap", category: "Plumbing", unit: "1 piece", shop: "Partner hardware shop", price: 15000 },
  { id: "pipe-fittings", name: "Pipe fittings set", category: "Plumbing", unit: "1 set", shop: "Partner hardware shop", price: 6000 },
  { id: "copper-cable", name: "Copper cable 2.5 mm", category: "Electrical", unit: "10 m roll", shop: "Partner hardware shop", price: 9000 },
  { id: "double-socket", name: "Double wall socket", category: "Electrical", unit: "1 piece", shop: "Partner hardware shop", price: 3500 },
  { id: "led-bulbs", name: "LED bulbs", category: "Electrical", unit: "Pack of 4", shop: "Partner hardware shop", price: 5000 },
  { id: "floor-tiles", name: "Floor tiles 60 x 60", category: "Tiles", unit: "Box (1.44 m²)", shop: "Partner hardware shop", price: 18000 },
  { id: "tile-adhesive", name: "Tile adhesive", category: "Tiles", unit: "25 kg bag", shop: "Partner hardware shop", price: 11000 },
  { id: "grout", name: "Tile grout", category: "Tiles", unit: "5 kg bag", shop: "Partner hardware shop", price: 5500 },
];