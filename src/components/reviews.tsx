import Link from "next/link";
import { ArrowRight, Star } from "lucide-react";
import { Stars } from "@/components/stars";
import { ButtonLink } from "@/components/ui/button";
import { Avatar, NumberedLabel, cardClass } from "@/components/ui/layout";
import { initialsOf, publicName } from "@/lib/format";
import type { Review } from "@/lib/queries/reviews";
import { getT } from "@/i18n/server";

/** One review: stars, a few words, and who wrote it. Every card has the same shape. */
export async function ReviewCard({ review, withFundi = true }: { review: Review; withFundi?: boolean }) {
  const t = await getT();
  return (
    <figure className={`${cardClass} flex h-full flex-col p-5 transition duration-300 hover:border-fg/30 sm:p-6`}>
      <div className="flex items-center justify-between gap-3">
        <Stars rating={review.rating} />
        <span className="text-xs text-fg/65">{t.moment(review.date)}</span>
      </div>
      {review.text ? (
        <blockquote translate="no" className={`mt-4 leading-relaxed wrap-break-word ${withFundi ? "line-clamp-4" : ""}`}>
          “{review.text}”
        </blockquote>
      ) : (
        <p className="mt-4 text-fg/65">{t("Rated without a comment.")}</p>
      )}
      <figcaption className="mt-auto pt-5">
        <div className="flex items-center gap-3 border-t border-fg/10 pt-4">
          <Avatar initials={initialsOf(review.name)} />
          <div className="min-w-0 text-sm">
            <p className="font-medium">{t.say(review.name)}</p>
            <p className="text-fg/65">
              {t.say(review.service)} · {review.area}
            </p>
            {withFundi && review.fundi && (
              <p className="text-fg/65">
                {t("Fundi:")}{" "}
                <Link
                  href={`/fundis/${review.fundi.id}`}
                  className="text-fg underline decoration-fg/30 underline-offset-4 hover:decoration-fg"
                >
                  {publicName(review.fundi.name)}
                </Link>
              </p>
            )}
          </div>
        </div>
      </figcaption>
    </figure>
  );
}

/** The average, with one bar for each number of stars */
export async function RatingSummary({
  average,
  count,
  perStar,
}: {
  average: number;
  count: number;
  perStar: { stars: number; count: number }[];
}) {
  const t = await getT();
  return (
    <div>
      <div className="flex items-center gap-4">
        <p className="font-heading text-5xl leading-none font-medium tracking-tight tabular-nums">{average.toFixed(1)}</p>
        <div>
          <Stars rating={average} />
          <p className="mt-1 text-sm text-fg/65">{t.count(count, "{} review", "{} reviews")}</p>
        </div>
      </div>
      <ul className="mt-6 grid max-w-sm gap-2">
        {perStar.map((row) => (
          <li key={row.stars} className="flex items-center gap-3 text-sm text-fg/70">
            <span className="flex w-7 items-center gap-1 tabular-nums">
              {row.stars}
              <Star className="h-3 w-3 fill-fg/60 text-fg/60" aria-hidden="true" />
            </span>
            <span aria-hidden="true" className="h-1.5 flex-1 overflow-hidden rounded-full bg-fg/10">
              <span className="block h-full rounded-full bg-fg" style={{ width: `${(row.count / count) * 100}%` }} />
            </span>
            <span className="w-6 text-right tabular-nums">{row.count}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

const SPAN = ["", "sm:col-span-1 lg:col-span-2", "sm:col-span-2 lg:col-span-1"];

/** The home page section: the average beside the title, then three equal cards */
export async function ReviewsSection({ average, count, reviews }: { average: number; count: number; reviews: Review[] }) {
  const t = await getT();
  const shown = reviews.slice(0, 3);
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
        <div>
          <NumberedLabel number="04">{t("Reviews")}</NumberedLabel>
          <h2 className="mt-4 text-3xl leading-[1.15] sm:text-4xl">{t("What customers say")}</h2>
        </div>
        {count > 0 && (
          <p className="flex items-center gap-3">
            <span className="font-heading text-2xl font-medium tabular-nums">{average.toFixed(1)}</span>
            <Stars rating={average} />
            <span className="text-sm text-fg/65">{t.count(count, "{} review", "{} reviews")}</span>
          </p>
        )}
      </div>

      <ul className="mt-8 grid gap-4 sm:grid-cols-2 md:mt-10 lg:grid-cols-3">
        {shown.map((review) => (
          <li key={review.id}>
            <ReviewCard review={review} />
          </li>
        ))}
        {shown.length < 3 && (
          <li className={shown.length > 0 ? SPAN[shown.length] : "sm:col-span-2 lg:col-span-3"}>
            <ReviewNudge first={shown.length === 0} />
          </li>
        )}
      </ul>

      {shown.length === 3 && (
        <Link
          href="/fundis"
          className="group mt-7 inline-flex min-h-11 items-center gap-2 font-medium underline decoration-fg/30 underline-offset-8 transition hover:decoration-fg"
        >
          {t("See all fundis and their reviews")}
          <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" aria-hidden="true" />
        </Link>
      )}
    </>
  );
}

/** Fills the row while there are only a few reviews, and says how to add one */
async function ReviewNudge({ first }: { first: boolean }) {
  const t = await getT();
  return (
    <div className="flex h-full flex-col items-start justify-center rounded-3xl border border-dashed border-fg/25 p-6 sm:p-8">
      <h3 className="text-xl">{first ? t("Be the first to review") : t("Had a repair with KoFi?")}</h3>
      <p className="mt-2 max-w-sm text-fg/70">
        {first
          ? t("Only customers with a finished job can write here.")
          : t("Rate your fundi and help your neighbours choose.")}
      </p>
      <ButtonLink href={first ? "/services" : "/fundis"} variant="outline" className="mt-5">
        {first ? t("Book a repair") : t("Find your fundi")}
      </ButtonLink>
    </div>
  );
}
