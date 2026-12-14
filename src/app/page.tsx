import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Droplets,
  LayoutGrid,
  PaintRoller,
  Search,
  ShieldCheck,
  Wallet,
  Zap,
} from "lucide-react";

const categories = [
  {
    name: "Plumbing",
    slug: "plumbing",
    text: "Taps, pipes and drains",
    from: "RWF 8,000",
    icon: Droplets,
  },
  {
    name: "Electrical",
    slug: "electrical",
    text: "Sockets, lights and wiring",
    from: "RWF 9,000",
    icon: Zap,
  },
  {
    name: "Painting",
    slug: "painting",
    text: "Rooms, walls and gates",
    from: "RWF 25,000",
    icon: PaintRoller,
  },
  {
    name: "Tiling",
    slug: "tiling",
    text: "Floors and bathrooms",
    from: "RWF 15,000",
    icon: LayoutGrid,
  },
];

const steps = [
  {
    title: "Choose a fix",
    text: "Pick a service and see the price before you book.",
  },
  {
    title: "A fundi comes",
    text: "A verified fundi arrives at the time you choose.",
  },
  {
    title: "Pay when done",
    text: "Pay with MoMo or Airtel Money, only after the job.",
  },
];

export default function HomePage() {
  return (
    <main>
      {/* Hero */}
      <section className="mx-auto grid max-w-6xl items-center gap-14 px-6 pt-10 pb-20 md:grid-cols-2 md:pt-14">
        <div>
          <p className="text-xs font-medium tracking-[0.18em] text-taupe uppercase">
            Home repairs in Kigali
          </p>

          <h1 className="mt-4 text-5xl leading-[1.12] md:text-6xl">
            Something broken?
            <br />
            Get it{" "}
            <span className="inline-block rounded-full bg-beige px-4 py-1 leading-none italic">
              fixed
            </span>{" "}
            today.
          </h1>

          <p className="mt-6 max-w-md text-lg leading-relaxed text-ink/70">
            Verified fundis at fixed prices. Pay with MoMo or Airtel Money
            only when the job is done.
          </p>

          <form
            action="/services"
            className="mt-8 flex h-14 max-w-md items-center rounded-full border border-ink/15 bg-white pr-1.5 pl-5 shadow-[0_4px_16px_rgba(17,17,17,0.06)] transition focus-within:border-ink/40"
          >
            <Search className="h-5 w-5 shrink-0 text-ink/40" aria-hidden="true" />
            <label htmlFor="q" className="sr-only">
              What needs fixing?
            </label>
            <input
              id="q"
              name="q"
              type="search"
              placeholder="What needs fixing?"
              className="h-full min-w-0 flex-1 bg-transparent px-3 text-base outline-none placeholder:text-ink/45"
            />
            <button
              type="submit"
              className="inline-flex h-11 shrink-0 items-center gap-2 rounded-full bg-ink px-5 text-sm font-medium text-white transition hover:bg-ink/85"
            >
              Find a fundi
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>

          <p className="mt-5 text-sm text-ink/60">
            Not sure what you need?{" "}
            <Link
              href="/quote"
              className="font-medium text-ink underline decoration-ink/30 underline-offset-4 transition hover:decoration-ink"
            >
              Get a free quote
            </Link>
          </p>
        </div>

        <div className="relative mx-auto w-full max-w-[19rem] md:max-w-[22rem]">
          <div className="relative aspect-[4/5] overflow-hidden rounded-t-full rounded-b-3xl bg-beige">
            <Image
              src="/images/hero-fundi.jpg"
              alt="A KoFi fundi repairing a pipe in a Kigali home"
              fill
              preload
              sizes="(min-width: 768px) 22rem, 19rem"
              className="object-cover"
            />
          </div>

          {/* Verified card: right side */}
          <div className="absolute top-[42%] -right-4 flex items-center gap-3 rounded-2xl bg-ink px-4 py-3 text-white shadow-xl md:-right-20">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </span>
            <span>
              <span className="block text-sm font-medium whitespace-nowrap">
                Every fundi is verified
              </span>
              <span className="block text-xs whitespace-nowrap text-white/70">
                ID, skills and TVET badge
              </span>
            </span>
          </div>

          {/* Payment pill: bottom left */}
          <div className="absolute bottom-6 -left-4 flex items-center gap-2 rounded-full bg-white px-4 py-2.5 shadow-lg md:-left-16">
            <Wallet className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="text-sm font-medium whitespace-nowrap">
              Pay with MoMo after the job
            </span>
          </div>
        </div>
      </section>

      {/* Services */}
      <section className="mx-auto max-w-6xl px-6 py-16">
        <p className="text-xs font-medium tracking-[0.18em] text-taupe uppercase">
          Services
        </p>
        <div className="mt-2 flex items-end justify-between gap-4">
          <h2 className="text-3xl md:text-4xl">What we fix</h2>
          <Link
            href="/services"
            className="hidden items-center gap-1.5 text-sm font-medium text-ink/70 transition hover:text-ink sm:inline-flex"
          >
            See all services
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((category) => {
            const Icon = category.icon;
            return (
              <Link
                key={category.slug}
                href={`/services?category=${category.slug}`}
                className="rounded-2xl border border-ink/10 bg-white p-6 transition hover:border-ink/40"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-beige">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-5 text-lg">{category.name}</h3>
                <p className="mt-1 text-sm text-ink/60">{category.text}</p>
                <p className="mt-5 text-sm font-medium">From {category.from}</p>
              </Link>
            );
          })}
        </div>

        <Link
          href="/services"
          className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium sm:hidden"
        >
          See all services
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-6xl px-6 py-16">
        <p className="text-xs font-medium tracking-[0.18em] text-taupe uppercase">
          How it works
        </p>
        <h2 className="mt-2 text-3xl md:text-4xl">
          Simple from start to finish
        </h2>

        <ol className="mt-8 grid gap-8 border-t border-ink/10 pt-8 md:grid-cols-3">
          {steps.map((step, index) => (
            <li key={step.title}>
              <p className="text-sm text-taupe">Step {index + 1}</p>
              <h3 className="mt-2 text-lg">{step.title}</h3>
              <p className="mt-2 leading-relaxed text-ink/60">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Join as a fundi */}
      <section className="mx-auto max-w-6xl px-6 pt-4 pb-24">
        <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-beige p-8 md:flex-row md:items-center md:p-10">
          <div>
            <h2 className="text-2xl md:text-3xl">Are you a fundi?</h2>
            <p className="mt-2 text-ink/70">
              Join KoFi to get steady jobs and fair pay.
            </p>
          </div>
          <Link
            href="/join"
            className="inline-flex items-center gap-2 rounded-full border border-ink px-6 py-3 text-sm font-medium transition hover:bg-ink hover:text-white"
          >
            Join as a fundi
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </main>
  );
}