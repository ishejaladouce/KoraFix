"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, BadgeCheck, MapPin, Star, Users } from "lucide-react";
import { WorkPhoto } from "@/components/work-photo";
import { Button, ButtonLink } from "@/components/ui/button";
import { chipClass } from "@/components/ui/form";
import { EmptyState, cardClass } from "@/components/ui/layout";
import { publicName } from "@/lib/format";
import type { FundiCard } from "@/lib/queries/reviews";
import { useT } from "@/i18n/client";

/** Every verified fundi, with a filter for the type of work */
export function FundiList({ fundis }: { fundis: FundiCard[] }) {
  const t = useT();
  const [skill, setSkill] = useState("All");
  const skills = [...new Set(fundis.flatMap((fundi) => fundi.skills))].sort();
  const shown = fundis.filter((fundi) => skill === "All" || fundi.skills.includes(skill));

  if (fundis.length === 0) {
    return (
      <div className="mt-14">
        <EmptyState icon={Users} title={t("Our first fundis are on their way")} action={<ButtonLink href="/join">{t("Join as a fundi")}</ButtonLink>}>
          {t("We are checking their ID and skills now. Are you a fundi? Apply for free.")}
        </EmptyState>
      </div>
    );
  }

  return (
    <div className="mt-12">
      <div className="flex flex-wrap gap-2" role="group" aria-label={t("Filter by skill")}>
        {["All", ...skills].map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setSkill(item)}
            aria-pressed={skill === item}
            className={chipClass(skill === item)}
          >
            {t.say(item)}
          </button>
        ))}
      </div>

      <p className="mt-8 text-sm text-fg/65" aria-live="polite">
        {t.count(shown.length, "{} verified fundi", "{} verified fundis")}
      </p>

      {shown.length > 0 ? (
        <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((fundi, index) => (
            <li key={fundi.id}>
              <Link
                href={`/fundis/${fundi.id}`}
                className={`${cardClass} group flex h-full flex-col overflow-hidden transition duration-500 hover:-translate-y-1 hover:border-fg/30`}
              >
                <WorkPhoto eager={index < 3} skill={skill === "All" ? fundi.skills[0] : skill} className="aspect-[5/3]" sizes="(min-width: 1024px) 26rem, (min-width: 640px) 50vw, 100vw" />
                <span className="flex flex-1 flex-col p-6 sm:p-7">
                  <span className="flex items-start justify-between gap-4">
                    <h2 translate="no" className="text-2xl leading-tight sm:text-[1.7rem]">
                      {publicName(fundi.name)}
                    </h2>
                    {fundi.reviews > 0 && (
                      <span className="flex items-center gap-1.5 font-heading text-xl font-medium tabular-nums">
                        <Star className="h-4 w-4 fill-fg" aria-hidden="true" />
                        {fundi.rating.toFixed(1)}
                      </span>
                    )}
                  </span>
                  <span className="mt-1.5 block text-fg/75">{fundi.skills.map(t.say).join(", ")}</span>
                  <span className="mt-4 flex items-start gap-2 text-sm text-fg/65">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                    <span>{fundi.areas.join(", ")}</span>
                  </span>
                  <span className="mt-auto flex items-center justify-between gap-4 pt-6">
                    <span className="flex items-center gap-2 text-sm text-fg/75">
                      <BadgeCheck className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                      <span>
                        {fundi.jobsDone > 0 ? t.count(fundi.jobsDone, "{} job done", "{} jobs done") : t("New on KoFi")}
                        {" · "}
                        {fundi.reviews > 0 ? t.count(fundi.reviews, "{} review", "{} reviews") : t("No reviews yet")}
                      </span>
                    </span>
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-fg/20 transition duration-300 group-hover:bg-fg group-hover:text-bg">
                      <ArrowRight className="h-5 w-5 transition duration-300 group-hover:-rotate-45" aria-hidden="true" />
                    </span>
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-4">
          <EmptyState icon={Users} title={t("Nothing here yet")} action={<Button onClick={() => setSkill("All")}>{t("Show all fundis")}</Button>}>
            {t("No fundi has this skill right now.")}
          </EmptyState>
        </div>
      )}
    </div>
  );
}
