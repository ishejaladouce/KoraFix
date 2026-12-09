"use client";

import { useState } from "react";
import { Star } from "lucide-react";

const STARS = [1, 2, 3, 4, 5];

type Props = {
  fundiName: string;
  initial?: number;
};

export function RateJob({ fundiName, initial }: Props) {
  const [rating, setRating] = useState(initial ?? 0);
  const [hover, setHover] = useState(0);
  const [saved, setSaved] = useState(Boolean(initial));

  if (saved) {
    return (
      <div className="flex items-center gap-1 text-sm text-ink/60">
        {STARS.map((star) => (
          <Star
            key={star}
            size={16}
            strokeWidth={1.5}
            className={star <= rating ? "fill-ink text-ink" : "text-ink/20"}
          />
        ))}
        <span className="ml-2">You rated {fundiName}. Thank you!</span>
      </div>
    );
  }

  return (
    <div>
      <p className="text-sm font-medium">How was {fundiName}?</p>
      <div className="mt-2 flex gap-1" onMouseLeave={() => setHover(0)}>
        {STARS.map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => setRating(star)}
            onMouseEnter={() => setHover(star)}
            aria-label={`${star} star${star > 1 ? "s" : ""}`}
          >
            <Star
              size={22}
              strokeWidth={1.5}
              className={star <= (hover || rating) ? "fill-ink text-ink" : "text-ink/25"}
            />
          </button>
        ))}
      </div>
      <button
        type="button"
        disabled={rating === 0}
        onClick={() => setSaved(true)} // TODO (backend): save the rating
        className="mt-3 rounded-full bg-ink px-5 py-2 text-xs text-cream transition-colors hover:bg-ink/85 disabled:cursor-not-allowed disabled:opacity-30"
      >
        Send rating
      </button>
    </div>
  );
}