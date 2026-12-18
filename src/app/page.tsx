import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BadgeCheck, KeyRound, Search, ShieldCheck, Star, Store, Wallet, Wrench } from "lucide-react";
import { CategoryIcon } from "@/components/category-icon";
import { ButtonLink, buttonClass } from "@/components/ui/button";
import { Avatar, Eyebrow, cardClass, container } from "@/components/ui/layout";
import { categories } from "@/data/services";
import { formatRwf, initialsOf, plural, publicName } from "@/lib/format";
import { getTopFundis } from "@/lib/queries/catalog";
import { getServices } from "@/lib/queries/services";

const categoryText: Record<string, string> = {
  Plumbing: "Taps, pipes and drains",
  Electrical: "Sockets, lights and wiring",
  Painting: "Rooms, walls and gates",
  Tiling: "Floors and bathrooms",
};

const quickSearches = [
  { label: "Leaking tap", href: "/services/fix-leaking-tap" },
  { label: "Blocked drain", href: "/services/unblock-drain" },
  { label: "No power", href: "/services/fix-power-fault" },
];

const steps = [
  { title: "Choose a fix", text: "See the fixed price and pick a day that suits you." },
  { title: "A fundi accepts", text: "A verified fundi near you takes the job. You see their name and rating." },
  { title: "KoFi holds your money", text: "Pay with MoMo or Airtel Money. The fundi is not paid yet." },
  { title: "Share your code", text: "Happy with the work? Give your code, and the fundi gets paid." },
];

const moreLink =
  "group inline-flex min-h-10 items-center gap-1.5 text-sm font-medium text-ink/75 transition hover:text-ink";

export default async function HomePage() {
  const [services, fundis] = await Promise.all([getServices(), getTopFundis()]);
  const popular = [...services].sort((a, b) => a.price - b.price).slice(0, 6);

  return (
    <main className="overflow-x-clip">
      {/* Hero */}
      <section className={`${container} grid grid-cols-[minmax(0,1fr)] items-center gap-14 pt-10 pb-20 md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] md:pt-16 md:pb-28`}>
        <div className="animate-rise">
          <Eyebrow>Home repairs in Kigali</Eyebrow>
          <h1 className="mt-5 text-[2.2rem] leading-[1.14] min-[400px]:text-[2.5rem] sm:text-5xl lg:text-6xl">
            Something broken?
            <br />
            Get it{" "}
            <span className="inline-block rounded-full bg-beige px-4 py-1 leading-none italic">fixed</span>{" "}
            today.
          </h1>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-ink/70">
            Verified fundis at fixed prices. KoFi holds your payment until the job is done.
          </p>

          <form
            action="/services"
            role="search"
            className="mt-8 flex h-16 max-w-md items-center rounded-full border border-ink/15 bg-white pr-2 pl-5 shadow-soft transition focus-within:border-ink focus-within:ring-4 focus-within:ring-beige"
          >
            <Search className="h-5 w-5 shrink-0 text-ink/60" aria-hidden="true" />
            <label htmlFor="q" className="sr-only">
              What needs fixing?
            </label>
            <input
              id="q"
              name="q"
              type="search"
              placeholder="What needs fixing?"
              className="h-full min-w-0 flex-1 bg-transparent px-3 text-base placeholder:text-ink/55"
            />
            <button type="submit" className={buttonClass()}>
              Search
            </button>
          </form>

          <div className="mt-5 flex flex-wrap items-center gap-2 text-sm">
            <span className="mr-1 text-ink/65">Often booked:</span>
            {quickSearches.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="inline-flex min-h-9 items-center rounded-full bg-cream px-3.5 transition hover:bg-beige"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-[19rem] animate-rise [animation-delay:120ms] md:max-w-[22rem]">
          <div className="relative aspect-[4/5] overflow-hidden rounded-t-[9.5rem] rounded-b-3xl md:rounded-t-[11rem] bg-beige">
            <Image
              src="/images/hero-fundi.jpg"
              alt="A KoFi fundi repairing a pipe in a Kigali home"
              fill
              preload
              sizes="(min-width: 768px) 22rem, 19rem"
              className="object-cover"
            />
          </div>

          <div className="absolute top-[42%] -right-3 flex items-center gap-3 rounded-2xl bg-ink px-4 py-3 text-white shadow-lift lg:-right-16">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </span>
            <span>
              <span className="block text-sm font-medium whitespace-nowrap">Every fundi is verified</span>
              <span className="block text-xs whitespace-nowrap text-white/75">We check ID and skills</span>
            </span>
          </div>

          <div className="absolute bottom-6 -left-3 flex items-center gap-2 rounded-full bg-white px-4 py-2.5 shadow-lift lg:-left-14">
            <Wallet className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="text-sm font-medium whitespace-nowrap">MoMo, held until it&apos;s done</span>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className={`${container} pb-20 md:pb-28`}>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="text-3xl md:text-4xl">What we fix</h2>
          <Link href="/services" className={moreLink}>
            See all services
            <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" aria-hidden="true" />
          </Link>
        </div>
        <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {categories.map((category) => {
            const prices = services.filter((item) => item.category === category).map((item) => item.price);
            return (
              <Link
                key={category}
                href={`/services?category=${category.toLowerCase()}`}
                className={`${cardClass} group flex flex-col p-5 transition duration-300 hover:-translate-y-1 hover:border-ink/30 hover:shadow-lift sm:p-6`}
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-beige transition duration-300 group-hover:bg-ink group-hover:text-white">
                  <CategoryIcon category={category} />
                </span>
                <h3 className="mt-6 text-lg sm:text-xl">{category}</h3>
                <p className="mt-1 text-sm text-ink/65">{categoryText[category]}</p>
                {prices.length > 0 && (
                  <p className="mt-auto pt-5 text-sm font-medium">From {formatRwf(Math.min(...prices))}</p>
                )}
              </Link>
            );
          })}
        </div>
      </section>

      {/* Price list */}
      {popular.length > 0 && (
        <section className="bg-cream py-20 md:py-28">
          <div className={`${container} grid items-start gap-10 lg:grid-cols-[1fr_1.3fr] lg:gap-20`}>
            <div>
              <h2 className="text-3xl md:text-4xl">Know the price before you book</h2>
              <p className="mt-4 max-w-md text-lg leading-relaxed text-ink/70">
                No bargaining and no surprises. For bigger work, describe it once and compare prices
                from several fundis.
              </p>
              <ButtonLink href="/quote" variant="outline" className="mt-7">
                Get a free quote
              </ButtonLink>
            </div>
            <ul className="divide-y divide-ink/10 overflow-hidden rounded-3xl bg-white">
              {popular.map((service) => (
                <li key={service.slug}>
                  <Link
                    href={`/services/${service.slug}`}
                    className="group flex items-center gap-4 px-5 py-4 transition hover:bg-beige/50 focus-visible:-outline-offset-2 sm:px-7"
                  >
                    <span className="text-taupe">
                      <CategoryIcon category={service.category} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-medium">{service.title}</span>
                      <span className="block text-sm text-ink/65">{service.duration}</span>
                    </span>
                    <span className="font-medium">{formatRwf(service.price)}</span>
                    <ArrowRight
                      className="hidden h-4 w-4 text-ink/50 transition group-hover:translate-x-1 group-hover:text-ink sm:block"
                      aria-hidden="true"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* How it works */}
      <section className="on-dark bg-ink py-20 text-white md:py-28">
        <div className={`${container} grid items-center gap-14 lg:grid-cols-[1.2fr_1fr] lg:gap-20`}>
          <div>
            <h2 className="text-3xl md:text-4xl">You pay safely, every time</h2>
            <ol className="mt-10 grid gap-8 sm:grid-cols-2 sm:gap-x-10">
              {steps.map((step, index) => (
                <li key={step.title} className="border-t border-white/20 pt-5">
                  <span className="font-heading text-sm text-beige">{index + 1}</span>
                  <h3 className="mt-2 text-xl">{step.title}</h3>
                  <p className="mt-2 leading-relaxed text-white/70">{step.text}</p>
                </li>
              ))}
            </ol>
          </div>

          {/* A picture of what the customer sees */}
          <div aria-hidden="true" className="mx-auto w-full max-w-sm rotate-1 rounded-3xl bg-white p-6 text-ink shadow-lift">
            <div className="flex items-center gap-3">
              <Avatar initials="JB" dark />
              <div>
                <p className="text-sm text-ink/65">Your fundi</p>
                <p className="font-medium">Jean Bosco H.</p>
              </div>
              <BadgeCheck className="ml-auto h-5 w-5" />
            </div>
            <div className="mt-5 flex items-center justify-between rounded-2xl border border-ink/10 p-4">
              <div>
                <p className="font-medium">Fix a leaking tap</p>
                <p className="text-sm text-ink/65">{formatRwf(8000)}</p>
              </div>
              <span className="rounded-full bg-beige px-3 py-1 text-xs font-medium">Held by KoFi</span>
            </div>
            <div className="mt-3 rounded-2xl bg-beige p-5">
              <p className="flex items-center gap-1.5 text-sm text-ink/75">
                <KeyRound className="h-4 w-4" />
                Your completion code
              </p>
              <p className="mt-1 font-heading text-5xl font-semibold tracking-[0.2em]">4821</p>
              <p className="mt-2 text-sm text-ink/75">Share it only when the job is done well.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Real fundis from the database */}
      {fundis.length > 0 && (
        <section className={`${container} py-20 md:py-28`}>
          <h2 className="text-3xl md:text-4xl">Meet some of our fundis</h2>
          <p className="mt-3 max-w-xl text-lg text-ink/70">
            We check every fundi before their first job. Customers rate them after each one.
          </p>
          <ul className="mt-8 grid gap-4 md:grid-cols-3">
            {fundis.map((fundi) => (
              <li key={fundi.id} className={`${cardClass} p-6`}>
                <div className="flex items-center gap-4">
                  <span
                    aria-hidden="true"
                    className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-beige font-heading text-lg font-semibold"
                  >
                    {initialsOf(fundi.name)}
                  </span>
                  <div className="min-w-0">
                    <h3 className="flex items-center gap-1.5 text-lg">
                      {publicName(fundi.name)}
                      <BadgeCheck className="h-4 w-4 shrink-0" aria-label="Verified" />
                    </h3>
                    <p className="text-sm text-ink/65">{fundi.skills.join(", ")}</p>
                  </div>
                </div>
                <p className="mt-5 flex items-center gap-1.5">
                  <Star className="h-4 w-4 fill-ink" aria-hidden="true" />
                  <strong className="font-medium">{fundi.rating.toFixed(1)}</strong>
                  <span className="text-ink/65">
                    {plural(fundi.jobsDone, "job")} done
                    {fundi.workType === "TEAM" ? `, team of ${fundi.teamSize}` : ""}
                  </span>
                </p>
                <p className="mt-1 text-sm text-ink/65">Works in {fundi.areas.join(", ")}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Materials and fundis */}
      <section className={`${container} grid gap-4 pb-24 md:grid-cols-2 md:pb-32`}>
        <div className="flex flex-col items-start rounded-3xl bg-beige p-7 sm:p-10">
          <Store className="h-7 w-7" strokeWidth={1.5} aria-hidden="true" />
          <h2 className="mt-8 text-2xl md:text-3xl">Need paint, pipes or tiles?</h2>
          <p className="mt-3 mb-8 max-w-sm leading-relaxed text-ink/75">
            Order from checked hardware shops and get it delivered to your home.
          </p>
          <ButtonLink href="/materials" className="mt-auto">
            Shop materials
          </ButtonLink>
        </div>
        <div className="flex flex-col items-start rounded-3xl border border-ink/10 p-7 sm:p-10">
          <Wrench className="h-7 w-7" strokeWidth={1.5} aria-hidden="true" />
          <h2 className="mt-8 text-2xl md:text-3xl">Are you a fundi?</h2>
          <p className="mt-3 mb-8 max-w-sm leading-relaxed text-ink/75">
            Get jobs near you at clear prices, and see when the customer has paid.
          </p>
          <ButtonLink href="/join" variant="outline" className="mt-auto">
            Join as a fundi
          </ButtonLink>
        </div>
      </section>
    </main>
  );
}
