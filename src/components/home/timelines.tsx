import { BadgeCheck, MessageSquareQuote, ShieldCheck, Tag } from "lucide-react";
import { Reveal } from "@/components/reveal";
import { NumberedLabel } from "@/components/ui/layout";
import { getT } from "@/i18n/server";

const steps = [
  { title: "Choose", text: "Find your repair and see the fixed price. For bigger work, ask for a free quote." },
  { title: "Book", text: "Pick a day, a time and your address. A verified fundi near you takes the job." },
  {
    title: "Pay when done",
    text: "KoFi holds your MoMo payment while the fundi works. Happy with it? Share your code, and only then the fundi is paid.",
  },
];

/** 01 Choose, 02 Book, 03 Pay when done. The line draws as you scroll. */
export async function HowItWorks() {
  const t = await getT();
  return (
    <div className="grid gap-14 lg:grid-cols-[1fr_1.25fr] lg:gap-24">
      <Reveal className="lg:sticky lg:top-32 lg:self-start">
        <NumberedLabel number="02">{t("How it works")}</NumberedLabel>
        <h2 className="mt-6 text-4xl leading-[1.05] sm:text-6xl">
          {t("Three steps.")}
          <br />
          <span className="text-fg/50">{t("That's all.")}</span>
        </h2>
      </Reveal>
      <ol>
        {steps.map((step, index) => (
          <Reveal as="li" effect="line" key={step.title} className="relative grid grid-cols-[3.5rem_1fr] gap-x-5 sm:grid-cols-[6rem_1fr] sm:gap-x-10">
            {index < steps.length - 1 && (
              <span aria-hidden="true" className="absolute top-14 bottom-0 left-7 w-px bg-fg/12 sm:top-24 sm:left-12">
                <span className="draw-y absolute inset-0 bg-fg" />
              </span>
            )}
            <span className="draw-in flex h-14 w-14 items-center justify-center rounded-full border border-fg/30 font-heading text-lg font-medium tabular-nums sm:h-24 sm:w-24 sm:text-3xl">
              0{index + 1}
            </span>
            <div className={`draw-in pt-2 sm:pt-5 ${index < steps.length - 1 ? "pb-16 sm:pb-24" : ""}`}>
              <h3 className="text-3xl sm:text-5xl">{t.say(step.title)}</h3>
              <p className="mt-4 max-w-md text-lg leading-relaxed text-fg/70">{t.say(step.text)}</p>
            </div>
          </Reveal>
        ))}
      </ol>
    </div>
  );
}

const reasons = [
  {
    icon: BadgeCheck,
    title: "Verified fundis",
    text: "We check every fundi's ID and skills before they get jobs.",
  },
  {
    icon: Tag,
    title: "Fixed, fair prices",
    text: "You see the price before you book. No surprises.",
  },
  {
    icon: ShieldCheck,
    title: "Your money is safe",
    text: "KoFi holds your MoMo payment and pays the fundi only after you confirm the job is done.",
  },
  {
    icon: MessageSquareQuote,
    title: "Real reviews",
    text: "Only customers with a finished job can leave a review.",
  },
];

/** Icon circles on one thin line. On laptops the points sit left and right of it. */
export async function WhyKofi() {
  const t = await getT();
  return (
    <>
      <Reveal className="mx-auto flex max-w-3xl flex-col items-center text-center">
        <NumberedLabel number="03">{t("Why KoFi")}</NumberedLabel>
        <h2 className="mt-6 text-4xl leading-[1.05] sm:text-6xl">{t("Why Kigali homes choose KoFi")}</h2>
        <p className="mt-5 max-w-lg text-lg leading-relaxed text-fg/70">
          {t("Letting someone into your home takes trust. Here is how we earn it.")}
        </p>
      </Reveal>
      <ol className="mx-auto mt-16 max-w-4xl md:mt-24">
        {reasons.map(({ icon: Icon, title, text }, index) => {
          const left = index % 2 === 0;
          return (
            <Reveal
              as="li"
              effect="line"
              key={title}
              className="relative grid grid-cols-[4rem_1fr] gap-x-5 md:grid-cols-[1fr_5rem_1fr] md:gap-x-10"
            >
              {index < reasons.length - 1 && (
                <span aria-hidden="true" className="absolute top-16 bottom-0 left-8 w-px bg-fg/12 md:top-20 md:left-1/2">
                  <span className="draw-y absolute inset-0 bg-fg" />
                </span>
              )}
              <span className="draw-in z-10 flex h-16 w-16 items-center justify-center rounded-full border border-fg bg-bg md:col-start-2 md:row-start-1 md:h-20 md:w-20">
                <Icon className="h-6 w-6 md:h-7 md:w-7" strokeWidth={1.5} aria-hidden="true" />
              </span>
              <div
                className={`draw-in pt-3 md:row-start-1 md:pt-5 ${index < reasons.length - 1 ? "pb-14 md:pb-24" : ""} ${
                  left ? "md:col-start-1 md:text-right" : "md:col-start-3"
                }`}
              >
                <h3 className="text-2xl sm:text-3xl">{t.say(title)}</h3>
                <p className={`mt-2.5 max-w-sm leading-relaxed text-fg/70 ${left ? "md:ml-auto" : ""}`}>{t.say(text)}</p>
              </div>
            </Reveal>
          );
        })}
      </ol>
    </>
  );
}
