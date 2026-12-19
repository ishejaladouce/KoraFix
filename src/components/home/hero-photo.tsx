import Image from "next/image";
import { ShieldCheck, Wallet } from "lucide-react";
import { getT } from "@/i18n/server";

/*
  One photo seen through five tall windows. Together they make a house, and the thin
  line above is the roof from the KoFi logo. To change the picture, replace
  public/images/hero-fundi.jpg.
*/
const GAP = 2; // % between two windows
const WIDTH = (100 - GAP * 4) / 5;
const TOPS = [33, 17, 3, 17, 33]; // % from the top: the windows rise to the middle
const ORDER = [3, 1, 0, 2, 4]; // the middle window opens first

function clip(index: number) {
  const left = index * (WIDTH + GAP);
  return `${TOPS[index]}% ${100 - left - WIDTH}% 0% ${left}%`;
}

export async function HeroPhoto() {
  const t = await getT();
  return (
    <div className="relative mx-auto w-full max-w-[21rem] sm:max-w-[28rem] lg:mr-0 xl:max-w-[32rem]">
      <svg
        viewBox="0 0 100 40"
        fill="none"
        aria-hidden="true"
        className="absolute inset-x-[-4%] -top-[5%] w-[108%] overflow-visible"
      >
        <path
          d="M1 34 50 1l49 33"
          pathLength={1}
          className="roof-line stroke-fg/70"
          strokeWidth={0.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      <div className="group relative aspect-[1/1.06]">
        {TOPS.map((top, index) => (
          <div
            key={index}
            className="window absolute inset-0"
            style={
              {
                "--window": clip(index),
                "--wait": `${200 + ORDER[index] * 130}ms`,
                "--lift": index % 2 ? "-8px" : "8px",
              } as React.CSSProperties
            }
          >
            <Image
              src="/images/hero-fundi.jpg"
              alt={index === 0 ? t("A KoFi fundi repairing a pipe in a Kigali home") : ""}
              fill
              {...(index === 0 ? { preload: true } : { loading: "eager" as const })}
              sizes="(min-width: 1280px) 48rem, (min-width: 640px) 42rem, 32rem"
              className="object-cover object-[32%_50%] contrast-[1.08] grayscale"
            />
            <span aria-hidden="true" className="absolute inset-0 bg-linear-to-t from-black/50 to-transparent to-45%" />
          </div>
        ))}
      </div>

      <div className="absolute top-[50%] -right-3 flex items-center gap-3 rounded-2xl border border-fg/15 bg-bg/85 px-4 py-3 shadow-lift backdrop-blur-md sm:-right-6 xl:-right-8">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-fg text-bg">
          <ShieldCheck className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
        </span>
        <span>
          <span className="block text-sm font-medium whitespace-nowrap">{t("Every fundi is verified")}</span>
          <span className="block text-xs whitespace-nowrap text-fg/75">{t("We check ID and skills")}</span>
        </span>
      </div>

      <div className="absolute bottom-8 -left-2 flex items-center gap-2 rounded-full bg-fg px-4 py-2.5 text-bg shadow-lift sm:-left-8 lg:-left-3 xl:-left-8">
        <Wallet className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span className="text-sm font-medium whitespace-nowrap">{t("MoMo, held until it's done")}</span>
      </div>
    </div>
  );
}
