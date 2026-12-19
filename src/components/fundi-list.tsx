"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, BadgeCheck, MapPin, Star, Users } from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/button";
import { chipClass } from "@/components/ui/form";
import { EmptyState, cardClass } from "@/components/ui/layout";
import { initialsOf, plural, publicName } from "@/lib/format";
import type { FundiCard } from "@/lib/queries/reviews";

/** Every verified fundi, with a filter for the type of work */
export function FundiList({ fundis }: { fundis: FundiCard[] }) {
  const [skill, setSkill] = useState("All");
  const skills = [...new Set(fundis.flatMap((fundi) => fundi.skills))].sort();
  const shown = fundis.filter((fundi) => skill === "All" || fundi.skills.includes(skill));

  if (fundis.length === 0) {
    return (
      <div className="mt-14">
        <EmptyState icon={Users} title="Our first fundis are on their way" action={<ButtonLink href="/join">Join as a fundi</ButtonLink>}>
          We are checking their ID and skills now. Are you a fundi? Apply for free.
        </EmptyState>
      </div>
    );
  }

  return (
    <div className="mt-12">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by skill">
        {["All", ...skills].map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setSkill(item)}
            aria-pressed={skill === item}
            className={chipClass(skill === item)}
          >
            {item}
          </button>
        ))}
      </div>

      <p className="mt-8 text-sm text-fg/65" aria-live="polite">
        {plural(shown.length, "verified fundi")}
      </p>

      {shown.length > 0 ? (
        <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((fundi) => (
            <li key={fundi.id}>
              <Link href={`/fundis/${fundi.id}`} className={`${cardClass} flip group flex h-full flex-col p-6 sm:p-7`}>
                <span className="flex items-start justify-between gap-4">
                  <span
                    aria-hidden="true"
                    className="flex h-24 w-20 items-center justify-center rounded-t-full rounded-b-2xl border border-fg/20 font-heading text-2xl font-medium"
                  >
                    {initialsOf(fundi.name)}
                  </span>
                  <span className="text-right">
                    {fundi.reviews > 0 ? (
                      <>
                        <span className="flex items-center justify-end gap-1.5 font-heading text-2xl font-medium tabular-nums">
                          <Star className="h-4 w-4 fill-fg" aria-hidden="true" />
                          {fundi.rating.toFixed(1)}
                        </span>
                        <span className="text-sm text-fg/65">{plural(fundi.reviews, "review")}</span>
                      </>
                    ) : (
                      <span className="text-sm text-fg/65">No reviews yet</span>
                    )}
                  </span>
                </span>
                <h2 translate="no" className="mt-7 flex items-center gap-2 text-3xl leading-tight">
                  {publicName(fundi.name)}
                </h2>
                <p className="mt-2 text-fg/75">{fundi.skills.join(", ")}</p>
                <p className="mt-4 flex items-start gap-2 text-sm text-fg/65">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                  {fundi.areas.join(", ")}
                </p>
                <span className="mt-auto flex items-end justify-between gap-4 pt-8">
                  <span className="flex items-center gap-2 text-sm text-fg/75">
                    <BadgeCheck className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                    <span>{fundi.jobsDone > 0 ? `${plural(fundi.jobsDone, "job")} done` : "New on KoFi"}</span>
                  </span>
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-fg/20 transition duration-300 group-hover:bg-fg group-hover:text-bg">
                    <ArrowRight className="h-5 w-5 transition duration-300 group-hover:-rotate-45" aria-hidden="true" />
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-4">
          <EmptyState icon={Users} title="Nothing here yet" action={<Button onClick={() => setSkill("All")}>Show all fundis</Button>}>
            No fundi has this skill right now.
          </EmptyState>
        </div>
      )}
    </div>
  );
}
