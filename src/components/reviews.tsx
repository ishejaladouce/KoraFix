import Link from "next/link";
import { Star } from "lucide-react";
import { Stars } from "@/components/stars";
import { ButtonLink } from "@/components/ui/button";
import { Dots, cardClass } from "@/components/ui/layout";
import { publicName } from "@/lib/format";
import type { Review } from "@/lib/queries/reviews";
import { getT } from "@/i18n/server";

/** Who wrote it, for which service and where */
async function ReviewAuthor({ review, withFundi }: { review: Review; withFundi: boolean }) {
  const t = await getT();
  return (
    <div className="text-sm">
      <p className="text-base font-medium">{t.say(review.name)}</p>
      <p className="mt-0.5 text-fg/65">
        {review.service} · {review.area}
      </p>
      {withFundi && review.fundi ? (
        <p className="mt-0.5 text-fg/65">
          {t("Fundi:")}{" "}
          <Link
            href={`/fundis/${review.fundi.id}`}
            className="text-fg underline decoration-fg/30 underline-offset-4 hover:decoration-fg"
          >
            {publicName(review.fundi.name)}
          </Link>
        </p>
      ) : (
        <p className="mt-0.5 text-fg/65">{t.moment(review.date)}</p>
      )}
    </div>
  );
}

export async function ReviewCard({ review, withFundi = true }: { review: Review; withFundi?: boolean }) {
  const t = await getT();
  return (
    <figure className={`${cardClass} flex h-full flex-col p-6 transition duration-300 hover:border-fg/30 sm:p-7`}>
      <Stars rating={review.rating} />
      <blockquote translate={review.text ? "no" : undefined} className="mt-5 text-lg leading-relaxed wrap-break-word">
        {review.text ? `“${review.text}”` : t("Rated without a comment.")}
      </blockquote>
      <figcaption className="mt-auto border-t border-fg/10 pt-5 not-first:mt-7">
        <ReviewAuthor review={review} withFundi={withFundi} />
      </figcaption>
    </figure>
  );
}

export async function RatingSummary({ average, count }: { average: number; count: number }) {
  const t = await getT();
  return (
    <div>
      <p className="font-heading text-8xl leading-none font-medium tracking-tighter tabular-nums sm:text-9xl">
        {average.toFixed(1)}
      </p>
      <div className="mt-5">
        <Stars rating={average} className="h-5 w-5" />
      </div>
      <p className="mt-3 text-fg/70">{t("From {}", t.count(count, "{} real review", "{} real reviews"))}</p>
    </div>
  );
}

/** The newest review in large type, the others as cards */
export async function ReviewWall({ average, count, reviews }: { average: number; count: number; reviews: Review[] }) {
  const t = await getT();
  const [first, ...others] = reviews;
  const size = (first.text?.length ?? 0) > 140 ? "text-2xl sm:text-3xl" : "text-3xl sm:text-5xl";
  return (
    <div className="mt-14 md:mt-20">
      <div className="grid gap-12 lg:grid-cols-[18rem_1fr] lg:gap-20">
        <RatingSummary average={average} count={count} />
        <figure className="border-t border-fg/15 pt-8 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-20">
          <Stars rating={first.rating} className="h-5 w-5" />
          <blockquote translate={first.text ? "no" : undefined} className={`mt-6 font-heading leading-[1.2] font-medium tracking-tight wrap-break-word ${size}`}>
            {first.text ? `“${first.text}”` : t("{} out of 5 for {}.", first.rating, first.service.toLowerCase())}
          </blockquote>
          <figcaption className="mt-8">
            <ReviewAuthor review={first} withFundi />
          </figcaption>
        </figure>
      </div>
      {others.length > 0 && (
        <ul className={`mt-14 grid gap-4 sm:grid-cols-2 ${others.length > 2 ? "lg:grid-cols-4" : ""}`}>
          {others.map((review) => (
            <li key={review.id}>
              <ReviewCard review={review} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** No reviews yet: an invitation instead of an empty space */
export async function NoReviews() {
  const t = await getT();
  return (
    <div className="relative isolate mt-14 overflow-hidden rounded-3xl border border-fg/15 px-6 py-20 text-center md:mt-20 md:py-28">
      <Dots />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-10 left-1/2 -z-10 -translate-x-1/2 font-heading text-[22rem] leading-none text-fg/6 select-none"
      >
        “
      </span>
      <div className="flex justify-center gap-2" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star key={star} className="h-7 w-7 text-fg/60" strokeWidth={1.25} />
        ))}
      </div>
      <h3 className="mt-8 text-4xl sm:text-6xl">{t("Be the first to review")}</h3>
      <p className="mx-auto mt-5 max-w-md text-lg leading-relaxed text-fg/70">
        {t("Book a repair, and tell Kigali how it went. Only customers with a finished job can write here.")}
      </p>
      <ButtonLink href="/services" size="lg" className="mt-9">
        {t("Book a repair")}
      </ButtonLink>
    </div>
  );
}
