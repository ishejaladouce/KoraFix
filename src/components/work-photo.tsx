"use client";

import Image from "next/image";
import { CategoryIcon } from "@/components/category-icon";
import { workPhoto } from "@/data/categories";
import { useT } from "@/i18n/client";

/** A photo of the type of work, with its name on it, so it is clear that it is not a portrait */
export function WorkPhoto({
  skill,
  sizes,
  className = "",
  eager = false,
}: {
  skill: string | undefined;
  sizes: string;
  className?: string;
  eager?: boolean;
}) {
  const t = useT();
  const photo = workPhoto(skill);
  return (
    <span className={`theme-photo group relative block overflow-hidden ${className}`}>
      <Image
        src={photo.image}
        alt={t.say(photo.alt)}
        fill
        {...(eager ? { preload: true } : {})}
        sizes={sizes}
        className="photo object-cover object-[50%_72%]"
      />
      <span aria-hidden="true" className="absolute inset-0 bg-linear-to-t from-black/75 via-black/10 to-transparent" />
      <span className="absolute bottom-5 left-5 flex items-center gap-2.5 font-medium sm:left-7">
        <CategoryIcon category={skill ?? null} />
        {skill ? t.say(skill) : t("Home repair")}
      </span>
    </span>
  );
}
