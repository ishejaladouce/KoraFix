import {
  Droplets,
  Grid2x2,
  Hammer,
  Layers,
  type LucideIcon,
  PaintRoller,
  Wrench,
  Zap,
} from "lucide-react";

const icons: Record<string, LucideIcon> = {
  Plumbing: Droplets,
  Electrical: Zap,
  Painting: PaintRoller,
  Paint: PaintRoller,
  Tiling: Grid2x2,
  Tiles: Grid2x2,
  Masonry: Layers,
  Carpentry: Hammer,
};

/** The same small icon for a category everywhere on the site */
export function CategoryIcon({ category, className = "h-5 w-5" }: { category: string | null; className?: string }) {
  const Icon = icons[category ?? ""] ?? Wrench;
  return <Icon className={className} strokeWidth={1.75} aria-hidden="true" />;
}
