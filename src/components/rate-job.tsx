"use client";

import { useState } from "react";
import { Star } from "lucide-react";
import { toast } from "@/components/toast";
import { Button } from "@/components/ui/button";
import { FormError, inputClass } from "@/components/ui/form";
import { useAction } from "@/components/use-action";
import { rateJob } from "@/lib/actions/jobs";

const STARS = [1, 2, 3, 4, 5];
const WORDS = ["", "Poor", "Not great", "Okay", "Good", "Excellent"];

export function Stars({ rating }: { rating: number }) {
  return (
    <span role="img" aria-label={`${rating} out of 5 stars`} className="inline-flex gap-0.5">
      {STARS.map((star) => (
        <Star
          key={star}
          className={`h-4 w-4 ${star <= Math.round(rating) ? "fill-ink text-ink" : "text-ink/25"}`}
          aria-hidden="true"
        />
      ))}
    </span>
  );
}

export function RateJob({ jobId, fundiName }: { jobId: string; fundiName: string }) {
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [review, setReview] = useState("");
  const { pending, error, run } = useAction();
  const shown = hover || rating;

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        run(() => rateJob(jobId, rating, review), () => toast("Thank you for your rating"));
      }}
      className="rounded-2xl bg-cream p-5"
    >
      <fieldset>
        <legend className="font-medium">How was {fundiName}&apos;s work?</legend>
        <div className="mt-2 flex items-center" onMouseLeave={() => setHover(0)}>
          {STARS.map((star) => (
            <label
              key={star}
              onMouseEnter={() => setHover(star)}
              className="cursor-pointer rounded-full p-1.5 transition hover:scale-110 has-focus-visible:ring-2 has-focus-visible:ring-ink"
            >
              <input
                type="radio"
                name={`rating-${jobId}`}
                checked={rating === star}
                onChange={() => setRating(star)}
                className="sr-only"
              />
              <span className="sr-only">{`${star} ${star === 1 ? "star" : "stars"}`}</span>
              <Star
                className={`h-7 w-7 ${star <= shown ? "fill-ink text-ink" : "text-ink/30"}`}
                strokeWidth={1.5}
                aria-hidden="true"
              />
            </label>
          ))}
          <span className="ml-3 text-sm text-ink/70">{WORDS[shown]}</span>
        </div>
      </fieldset>
      {rating > 0 && (
        <div className="mt-3 grid animate-pop gap-3">
          <label htmlFor={`review-${jobId}`} className="text-sm font-medium">
            Add a few words <span className="font-normal text-ink/65">(optional)</span>
          </label>
          <textarea
            id={`review-${jobId}`}
            rows={2}
            maxLength={500}
            value={review}
            onChange={(event) => setReview(event.target.value)}
            placeholder="On time, clean work…"
            className={inputClass}
          />
          <FormError>{error}</FormError>
          <div>
            <Button type="submit" size="sm" pending={pending}>
              Send rating
            </Button>
          </div>
        </div>
      )}
    </form>
  );
}
