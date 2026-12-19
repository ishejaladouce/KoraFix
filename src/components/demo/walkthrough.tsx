"use client";

import { type ComponentType, useEffect, useEffectEvent, useRef, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  HardHat,
  LayoutDashboard,
  type LucideIcon,
  Pause,
  Play,
  RotateCcw,
  Store,
  UserRound,
} from "lucide-react";
import * as scenes from "@/components/demo/scenes";
import { Dots } from "@/components/ui/layout";
import { useT } from "@/i18n/client";
import type { Key } from "@/i18n/en";

const STEP_TIME = 8600; // 21 steps: about 3 minutes in all
const TICK = 100;

type Part = { name: Key; icon: LucideIcon; steps: { text: Key; Scene: ComponentType }[] };

const PARTS: Part[] = [
  {
    name: "Customer",
    icon: UserRound,
    steps: [
      { text: "Create an account with your phone number. No password.", Scene: scenes.SignUpScene },
      { text: "Book a fixed-price fix, or ask for a free quote.", Scene: scenes.BookScene },
      { text: "Accept a quote and pay with MoMo. KoFi holds the money.", Scene: scenes.PayScene },
      { text: "Job done? Give the fundi your 4-digit completion code.", Scene: scenes.CodeScene },
      { text: "Rate the fundi, so other homes can choose well.", Scene: scenes.RateScene },
      { text: "Buy materials and follow the delivery to your door.", Scene: scenes.MaterialsScene },
    ],
  },
  {
    name: "Fundi",
    icon: HardHat,
    steps: [
      { text: "Apply in 2 minutes with your skills and areas.", Scene: scenes.FundiApplyScene },
      { text: "KoFi checks your ID and skills, then approves you.", Scene: scenes.FundiApprovedScene },
      { text: "See job offers near you that match your skills.", Scene: scenes.OffersScene },
      { text: "Accept a fixed price, or send your own quote.", Scene: scenes.SendQuoteScene },
      { text: "Finish the job and type the customer's code.", Scene: scenes.FinishScene },
      { text: "Get paid on MoMo or Airtel Money.", Scene: scenes.PaidScene },
    ],
  },
  {
    name: "Shop",
    icon: Store,
    steps: [
      { text: "Apply with your shop name, address and delivery areas.", Scene: scenes.ShopApplyScene },
      { text: "KoFi checks your shop, then approves you.", Scene: scenes.ShopApprovedScene },
      { text: "Add your products and your prices.", Scene: scenes.ProductsScene },
      { text: "A customer orders. Confirm it and prepare the delivery.", Scene: scenes.ConfirmOrderScene },
      { text: "Deliver, type the delivery code, and get paid.", Scene: scenes.DeliverScene },
    ],
  },
  {
    name: "Admin",
    icon: LayoutDashboard,
    steps: [
      { text: "Check new fundis and shops, then approve them.", Scene: scenes.ApproveScene },
      { text: "Add services and set the fixed prices.", Scene: scenes.ServicesScene },
      { text: "Watch every job, order and payment in one place.", Scene: scenes.WatchScene },
      { text: "Code confirmed? Release the payment to the fundi or shop.", Scene: scenes.ReleaseScene },
    ],
  },
];

// All steps in one line, so "next" goes from one part to the following one
const ALL = PARTS.flatMap((part, partIndex) => part.steps.map((step, index) => ({ ...step, partIndex, index })));
const startOf = (partIndex: number) => ALL.findIndex((step) => step.partIndex === partIndex);

/** The moving bar of the current step. When it is full, `onDone` opens the next step. */
function Timer({ playing, onDone }: { playing: boolean; onDone: () => void }) {
  const bar = useRef<HTMLSpanElement>(null);
  const time = useRef(0);
  const done = useEffectEvent(onDone);

  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => {
      const box = bar.current?.getBoundingClientRect();
      // Wait while the visitor looks at something else
      if (!bar.current || !box || document.hidden || box.bottom < -600 || box.top > window.innerHeight + 300) return;
      time.current += TICK;
      bar.current.style.transform = `scaleX(${Math.min(time.current / STEP_TIME, 1)})`;
      if (time.current >= STEP_TIME) {
        clearInterval(timer);
        done();
      }
    }, TICK);
    return () => clearInterval(timer);
  }, [playing]);

  return (
    <span
      ref={bar}
      className="absolute inset-0 origin-left rounded-full bg-fg transition-transform duration-100 ease-linear"
      style={{ transform: "scaleX(0)" }}
    />
  );
}

const roundButton =
  "flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-fg/25 transition hover:border-fg hover:bg-fg hover:text-bg disabled:pointer-events-none disabled:opacity-35";

/** The guided tour on /demo: it plays by itself and can be paused or clicked through */
export function Walkthrough() {
  const t = useT();
  const [position, setPosition] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [finished, setFinished] = useState(false);

  // Plays by itself, except for people who asked their device for less movement
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const start = setTimeout(() => setPlaying(true), 600);
    return () => clearTimeout(start);
  }, []);

  const { partIndex, index, text, Scene } = ALL[position];
  const part = PARTS[partIndex];
  const admin = part.name === "Admin";

  function open(next: number) {
    setPosition(next);
    setFinished(false);
  }

  function goOn() {
    if (position < ALL.length - 1) return open(position + 1);
    setPlaying(false);
    setFinished(true);
  }

  function playOrPause() {
    if (finished) open(0);
    setPlaying(finished || !playing);
  }

  return (
    <div role="region" aria-label={t("See how KoFi works")}>
      <div
        role="group"
        aria-label={t("Choose who you are")}
        className="grid grid-cols-4 gap-1 rounded-3xl border border-fg/12 bg-surface p-1.5 shadow-card sm:inline-grid sm:rounded-full"
      >
        {PARTS.map(({ name, icon: Icon }, item) => {
          const active = item === partIndex;
          return (
            <button
              key={name}
              type="button"
              aria-pressed={active}
              onClick={() => open(startOf(item))}
              className={`flex min-h-14 min-w-0 flex-col items-center justify-center gap-1 rounded-2xl px-1 text-xs font-medium transition sm:min-h-12 sm:flex-row sm:gap-2 sm:rounded-full sm:px-6 sm:text-sm ${
                active ? "bg-fg text-bg" : "text-fg/75 hover:bg-fg/8 hover:text-fg"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              {t(name)}
            </button>
          );
        })}
      </div>

      <div className="relative isolate mt-5 grid overflow-hidden rounded-[2rem] border border-fg/12 bg-surface shadow-card lg:grid-cols-2">
        <Dots />
        <div className="flex min-w-0 flex-col p-6 sm:p-10 lg:p-12">
          <p className="flex items-center gap-4 text-xs font-medium tracking-[0.22em] text-muted uppercase">
            <span className="text-fg tabular-nums">0{index + 1}</span>
            <span aria-hidden="true" className="h-px w-10 bg-fg/30" />
            {t(part.name)}
          </p>
          <h2
            key={position}
            aria-live={playing ? "off" : "polite"}
            className="mt-6 min-h-34 animate-rise text-3xl leading-[1.12] sm:text-4xl lg:min-h-56 lg:text-5xl"
          >
            {t(text)}
          </h2>

          <div className="mt-8 lg:mt-auto">
            <div className="flex gap-1.5">
              {part.steps.map((step, item) => (
                <button
                  key={step.text}
                  type="button"
                  aria-label={t("Step {} of {}", item + 1, part.steps.length)}
                  aria-current={item === index ? "step" : undefined}
                  onClick={() => open(startOf(partIndex) + item)}
                  className="group flex h-8 flex-1 items-center"
                >
                  <span className="relative h-1.5 w-full overflow-hidden rounded-full bg-fg/18 transition group-hover:bg-fg/30">
                    {item < index || finished ? (
                      <span className="absolute inset-0 rounded-full bg-fg" />
                    ) : (
                      item === index && <Timer key={position} playing={playing} onDone={goOn} />
                    )}
                  </span>
                </button>
              ))}
            </div>
            <div className="mt-4 flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => open(position - 1)}
                disabled={position === 0}
                aria-label={t("Step back")}
                className={roundButton}
              >
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={playOrPause}
                className="flex h-12 min-w-32 items-center justify-center gap-2 rounded-full bg-fg px-5 font-medium text-bg transition hover:bg-fg/85"
              >
                {finished ? (
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                ) : playing ? (
                  <Pause className="h-4 w-4 fill-current" aria-hidden="true" />
                ) : (
                  <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                )}
                {finished ? t("Play again") : playing ? t("Pause") : t("Play")}
              </button>
              <button
                type="button"
                onClick={() => open(position + 1)}
                disabled={position === ALL.length - 1}
                aria-label={t("Next step")}
                className={roundButton}
              >
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* The sentence beside it says the same, so screen readers skip the drawing */}
        <div
          aria-hidden="true"
          className="flex min-w-0 items-center justify-center border-t border-fg/10 bg-faint p-5 sm:p-10 lg:border-t-0 lg:border-l"
        >
          <div
            className={`theme-light flex h-[33rem] w-full flex-col overflow-hidden border-fg/15 shadow-lift ${
              admin ? "max-w-lg rounded-2xl border" : "max-w-[19rem] rounded-[2.4rem] border-[7px]"
            }`}
          >
            {admin ? (
              <div className="flex h-10 shrink-0 items-center gap-1.5 border-b border-fg/10 px-4">
                {[0, 1, 2].map((dot) => (
                  <span key={dot} className="h-2.5 w-2.5 rounded-full bg-fg/20" />
                ))}
              </div>
            ) : (
              <div className="flex h-9 shrink-0 items-center justify-center">
                <span className="h-1.5 w-16 rounded-full bg-fg/20" />
              </div>
            )}
            <div
              key={position}
              className={`min-h-0 flex-1 overflow-hidden px-4 pb-5 ${admin ? "pt-6 sm:px-7" : "pt-3"}`}
            >
              <Scene />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
