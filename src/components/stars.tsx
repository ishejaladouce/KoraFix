import { Star } from "lucide-react";
import { getT } from "@/i18n/server";

export async function Stars({ rating, className = "h-4 w-4" }: { rating: number; className?: string }) {
  const t = await getT();
  return (
    <span
      role="img"
      aria-label={t("{} out of 5 stars", Number.isInteger(rating) ? rating : rating.toFixed(1))}
      className="inline-flex gap-1"
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`${className} ${star <= Math.round(rating) ? "fill-fg text-fg" : "text-fg/35"}`}
          strokeWidth={1.5}
          aria-hidden="true"
        />
      ))}
    </span>
  );
}
