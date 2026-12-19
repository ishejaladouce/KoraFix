import { QUOTE_CATEGORIES } from "@/lib/validation";

/**
 * Words and photos for each type of work. The services and prices themselves
 * come from the database (Admin → Services).
 * Photos: StockSnap, Rawpixel and Wikimedia Commons, public domain or CC0.
 */
type CategoryInfo = { text: string; image: string; alt: string };

const info: Record<(typeof QUOTE_CATEGORIES)[number], CategoryInfo> = {
  Plumbing: {
    text: "Leaks, taps, toilets and drains, so the water goes where it should.",
    image: "/images/plumbing.jpg",
    alt: "Water pipes and fittings on a workbench",
  },
  Electrical: {
    text: "Sockets, lights and power faults, done safely and tested before we leave.",
    image: "/images/electrical.jpg",
    alt: "An electrician working on a fuse box",
  },
  Painting: {
    text: "Rooms, walls and gates with straight lines and an even finish.",
    image: "/images/painting.jpg",
    alt: "A painter in overalls in front of a fresh white wall",
  },
  Tiling: {
    text: "Floors and bathrooms, from one broken tile to fresh grout.",
    image: "/images/tiling.jpg",
    alt: "A wall of small six-sided tiles",
  },
  Masonry: {
    text: "Walls, steps and repairs in brick, block and concrete.",
    image: "/images/masonry.jpg",
    alt: "A stone wall with clean joints",
  },
  Carpentry: {
    text: "Doors, shelves, cupboards and everything else made of wood.",
    image: "/images/carpentry.jpg",
    alt: "A carpenter smoothing wood with a hand plane",
  },
  Other: {
    text: "The small jobs around the house that never fit in one box.",
    image: "/images/other.jpg",
    alt: "A workshop full of tools",
  },
};

/**
 * The photo on a fundi's page and card. It shows hands, tools or materials, never a face,
 * so nobody thinks it is a portrait of that fundi.
 */
const work: Record<string, { image: string; alt: string }> = {
  Electrical: { image: "/images/work-electrical.jpg", alt: "Drill bits in a tool case" },
  Painting: { image: "/images/work-painting.jpg", alt: "A hand holding a paint roller" },
};

export const workPhoto = (skill: string | undefined) => work[skill ?? ""] ?? categoryInfo(skill ?? null);

export const categoryInfo = (category: string | null): CategoryInfo =>
  info[(category ?? "Other") as keyof typeof info] ?? info.Other;
