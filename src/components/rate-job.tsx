"use client";

import { useState } from "react";
import { Star } from "lucide-react";
import { toast } from "@/components/toast";
import { Button } from "@/components/ui/button";
import { FormError, inputClass } from "@/components/ui/form";
import { useAction } from "@/components/use-action";
import { rateJob } from "@/lib/actions/jobs";
import { useT } from "@/i18n/client";

const STARS = [1, 2, 3, 4, 5];
const WORDS = ["", "Poor", "Not great", "Okay", "Good", "Excellent"];

/** Stars, a comment and "keep my name private", for one finished job */
export function RateJob({ jobId, fundiName }: { jobId: string; fundiName: string }) {
  const t = useT();
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [review, setReview] = useState("");
  const [isPrivate, setIsPrivate] = useState(false);
  const { pending, error, run } = useAction();
  const shown = hover || rating;

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        run(() => rateJob(jobId, { rating, review, isPrivate }), () => toast(t("Thank you for your review")));
      }}
      className="rounded-2xl border border-fg/15 bg-faint p-5 sm:p-6"
    >
      <fieldset>
        <legend className="text-lg font-medium">{t("How was {}'s work?", fundiName)}</legend>
        <div className="mt-2 -ml-1.5 flex flex-wrap items-center" onMouseLeave={() => setHover(0)}>
          {STARS.map((star) => (
            <label
              key={star}
              onMouseEnter={() => setHover(star)}
              className="cursor-pointer rounded-full p-1.5 transition hover:scale-110 has-focus-visible:ring-2 has-focus-visible:ring-fg"
            >
              <input
                type="radio"
                name={`rating-${jobId}`}
                checked={rating === star}
                onChange={() => setRating(star)}
                className="sr-only"
              />
              <span className="sr-only">{t.count(star, "{} star", "{} stars")}</span>
              <Star
                className={`h-8 w-8 ${star <= shown ? "fill-fg text-fg" : "text-fg/40"}`}
                strokeWidth={1.25}
                aria-hidden="true"
              />
            </label>
          ))}
          <span className="ml-3 text-sm text-fg/75">{shown ? t.say(WORDS[shown]) : t("Tap a star")}</span>
        </div>
      </fieldset>
      {rating > 0 && (
        <div className="mt-4 grid animate-pop gap-4">
          <div>
            <label htmlFor={`review-${jobId}`} className="mb-2 block text-sm font-medium">
              {t("Add a few words")}{" "}<span className="font-normal text-fg/65">{t("(optional)")}</span>
            </label>
            <textarea
              id={`review-${jobId}`}
              rows={3}
              maxLength={500}
              value={review}
              onChange={(event) => setReview(event.target.value)}
              placeholder={t("On time, clean work…")}
              className={inputClass}
            />
          </div>
          <label className="flex cursor-pointer items-start gap-3">
            <input
              type="checkbox"
              checked={isPrivate}
              onChange={(event) => setIsPrivate(event.target.checked)}
              className="mt-0.5 h-5 w-5 shrink-0 accent-fg focus-visible:outline-2"
            />
            <span className="text-sm">
              <span className="block font-medium">{t("Keep my name private")}</span>
              <span className="block text-fg/65">
                {isPrivate
                  ? t("Your review is signed “A KoFi customer”.")
                  : t("Your review is public and shows your first name.")}
              </span>
            </span>
          </label>
          <FormError>{error}</FormError>
          <div>
            <Button type="submit" pending={pending}>
              {t("Send review")}
            </Button>
          </div>
        </div>
      )}
    </form>
  );
}
