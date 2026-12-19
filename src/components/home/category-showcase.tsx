"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, ArrowUpRight, Pause, Play } from "lucide-react";
import { formatRwf } from "@/lib/format";
import { useT } from "@/i18n/client";

export type ShowcaseItem = {
  category: string;
  text: string;
  image: string;
  alt: string;
  from: number;
  count: number;
  examples: string[];
};

const SECONDS = 5;

/**
 * The list of categories. Point at one (or tap it) to see its photo and price.
 * It moves to the next one by itself while it is on screen, until someone
 * chooses one or presses pause.
 */
export function CategoryShowcase({ items }: { items: ShowcaseItem[] }) {
  const t = useT();
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [visible, setVisible] = useState(false);
  const [hovering, setHovering] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const current = items[active] ?? items[0];
  const several = items.length > 1;
  const moving = several && playing && visible && !hovering;

  useEffect(() => {
    if (!ref.current) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), {
      threshold: 0.35,
    });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!moving || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setTimeout(() => setActive((index) => (index + 1) % items.length), SECONDS * 1000);
    return () => clearTimeout(timer);
  }, [moving, active, items.length]);

  function choose(index: number) {
    setActive(index);
    setPlaying(false);
  }

  return (
    <div
      ref={ref}
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
      className="mt-12 grid gap-8 md:mt-16 lg:grid-cols-[1fr_1.05fr] lg:gap-16"
    >
      {/* The photo */}
      <div className="lg:order-2">
        <Link
          href={`/services?category=${encodeURIComponent(current.category.toLowerCase())}`}
          className="theme-photo group relative block aspect-[4/3] overflow-hidden rounded-3xl sm:aspect-[16/11] lg:aspect-[5/5]"
        >
          {items.map((item, index) => (
            <Image
              key={item.category}
              src={item.image}
              alt={index === active ? t.say(item.alt) : ""}
              fill
              sizes="(min-width: 1024px) 40rem, 100vw"
              className={`photo object-cover ${index === active ? "opacity-100" : "opacity-0"}`}
              style={{ transitionProperty: "opacity, transform, filter", transitionDuration: "900ms" }}
            />
          ))}
          <span aria-hidden="true" className="absolute inset-0 bg-linear-to-t from-black/90 via-black/25 to-transparent" />
          <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-5 p-6 sm:p-8">
            <span key={current.category} className="animate-rise">
              <span className="block text-sm text-white/80">{t.count(current.count, "{} service from", "{} services from")}</span>
              <span className="mt-1 block font-heading text-3xl font-medium tracking-tight sm:text-5xl">
                {formatRwf(current.from)}
              </span>
              <span className="mt-3 block max-w-sm text-sm leading-relaxed text-white/80">
                {current.examples.join(" · ")}
              </span>
            </span>
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-fg text-bg transition duration-300 group-hover:rotate-45">
              <ArrowUpRight className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="sr-only">{t("See {} services", t.say(current.category).toLowerCase())}</span>
          </span>
        </Link>
      </div>

      {/* The list */}
      <div>
        <ul className="border-b border-fg/15">
          {items.map((item, index) => {
            const open = index === active;
            return (
              <li key={item.category} className="relative border-t border-fg/15">
                {open && moving && (
                  <span
                    aria-hidden="true"
                    className="absolute -top-px left-0 h-px w-full origin-left animate-fill bg-fg motion-reduce:hidden"
                    style={{ animationDuration: `${SECONDS}s` }}
                  />
                )}
                <button
                  type="button"
                  aria-expanded={open}
                  onMouseEnter={() => setActive(index)}
                  onFocus={() => setActive(index)}
                  onClick={() => choose(index)}
                  className="flex w-full items-center gap-5 py-4 text-left sm:py-5"
                >
                  <span className="w-7 text-xs text-muted tabular-nums">{String(index + 1).padStart(2, "0")}</span>
                  <span
                    className={`flex-1 font-heading text-3xl font-medium tracking-tight transition duration-500 sm:text-5xl ${
                      open ? "translate-x-1" : "text-fg/45"
                    }`}
                  >
                    {t.say(item.category)}
                  </span>
                  <ArrowRight
                    className={`h-5 w-5 shrink-0 transition duration-500 ${open ? "" : "-translate-x-3 opacity-0"}`}
                    aria-hidden="true"
                  />
                </button>
                <div
                  className={`grid transition-[grid-template-rows,opacity] duration-500 ${
                    open ? "grid-rows-[1fr] opacity-100" : "invisible grid-rows-[0fr] opacity-0"
                  }`}
                >
                  <div className="overflow-hidden">
                    <p className="max-w-md pb-6 pl-12 leading-relaxed text-fg/75">{t.say(item.text)}</p>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
        <div className="mt-6 flex items-center justify-between gap-4">
          <Link
            href="/services"
            className="group inline-flex min-h-11 items-center gap-2 font-medium underline decoration-fg/30 underline-offset-8 transition hover:decoration-fg"
          >
            {t("See all services")}
            <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" aria-hidden="true" />
          </Link>
          {several && (
            <button
              type="button"
              onClick={() => setPlaying(!playing)}
              aria-label={playing ? t("Stop changing the category") : t("Change the category by itself")}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-fg/20 transition hover:border-fg motion-reduce:hidden"
            >
              {playing ? (
                <Pause className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Play className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
