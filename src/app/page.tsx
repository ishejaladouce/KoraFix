import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";

const promises = [
  { title: "Verified", text: "Every fundi is checked" },
  { title: "Fixed prices", text: "Know the cost first" },
  { title: "MoMo & Airtel", text: "Pay the easy way" },
];

const steps = [
  { number: "01", title: "Choose", text: "Pick a quick fix or ask for a quote." },
  { number: "02", title: "Book", text: "A verified fundi comes at your time." },
  { number: "03", title: "Pay", text: "Pay with MoMo or Airtel when it's done." },
];

const services = [
  { title: "Plumbing", text: "Taps, pipes, drains" },
  { title: "Electrical", text: "Sockets, lights, wiring" },
  { title: "Painting", text: "Rooms, walls, gates" },
  { title: "Tiling", text: "Floors, bathrooms, kitchens" },
];

export default function Home() {
  return (
    <main>
      {/* Hero */}
      <section className="mx-auto grid max-w-7xl gap-12 px-5 py-14 sm:px-8 md:grid-cols-2 md:items-center md:py-20">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-taupe">
            Home repairs, done right
          </p>
          <h1 className="mt-5 text-5xl leading-[1.05] sm:text-6xl">
            Trusted fundis for every home in Kigali
          </h1>
          <p className="mt-5 max-w-md text-ink/60">
            Book a verified fundi at a fair, fixed price. Materials come from
            trusted shops.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href="/services"
              className="inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 text-sm text-cream transition-colors hover:bg-ink/85"
            >
              Book a fix
              <ArrowRight size={16} strokeWidth={1.5} />
            </Link>
            <Link
              href="/quote"
              className="rounded-full border border-ink/20 px-6 py-3 text-sm transition-colors hover:border-ink"
            >
              Get a quote
            </Link>
          </div>

          <dl className="mt-12 grid max-w-md grid-cols-3 divide-x divide-ink/10 border-t border-ink/10 pt-6">
            {promises.map((promise) => (
              <div key={promise.title} className="px-4 first:pl-0">
                <dt className="text-sm font-medium">{promise.title}</dt>
                <dd className="mt-1 text-xs text-ink/50">{promise.text}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="relative">
          {/* Placeholder: we'll replace this with a real photo */}
          <div className="aspect-[4/5] w-full rounded-2xl bg-taupe/25 md:aspect-square" />

          <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between rounded-xl bg-cream p-4 shadow-sm sm:left-auto sm:w-64">
            <div>
              <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-taupe">
                Quick fix
              </p>
              <p className="mt-1 font-serif text-lg">Leaking tap</p>
              <p className="text-xs text-ink/50">Verified fundi · Fixed price</p>
            </div>
            <Link
              href="/services"
              aria-label="Book a leaking tap fix"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-ink text-cream transition-colors hover:bg-ink/85"
            >
              <ArrowUpRight size={16} strokeWidth={1.5} />
            </Link>
          </div>
        </div>
      </section>

      {/* Calm strip */}
      <div className="border-y border-ink/10">
        <p className="mx-auto max-w-7xl px-5 py-4 text-center text-sm text-ink/60 sm:px-8">
          Verified fundis · Fixed prices · Materials from trusted shops · Pay
          with MoMo or Airtel Money
        </p>
      </div>

      {/* How it works */}
      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8">
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-taupe">
          How it works
        </p>
        <h2 className="mt-4 text-4xl">Three simple steps</h2>

        <div className="mt-12 grid gap-10 md:grid-cols-3">
          {steps.map((step) => (
            <div key={step.number} className="border-t border-ink/10 pt-6">
              <p className="font-serif text-3xl text-taupe">{step.number}</p>
              <h3 className="mt-4 text-2xl">{step.title}</h3>
              <p className="mt-2 text-sm text-ink/60">{step.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Popular services */}
      <section className="mx-auto max-w-7xl px-5 pb-20 sm:px-8">
        <div className="flex items-end justify-between gap-6">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-taupe">
              Services
            </p>
            <h2 className="mt-4 text-4xl">What we fix</h2>
          </div>
          <Link
            href="/services"
            className="hidden items-center gap-2 text-sm text-ink/70 transition-colors hover:text-ink sm:inline-flex"
          >
            See all services
            <ArrowRight size={16} strokeWidth={1.5} />
          </Link>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {services.map((service) => (
            <Link
              key={service.title}
              href="/services"
              className="group flex items-end justify-between rounded-2xl bg-white/60 p-6 transition-colors hover:bg-white"
            >
              <div>
                <h3 className="text-2xl">{service.title}</h3>
                <p className="mt-1 text-sm text-ink/50">{service.text}</p>
              </div>
              <ArrowUpRight
                size={18}
                strokeWidth={1.5}
                className="text-ink/40 transition-colors group-hover:text-ink"
              />
            </Link>
          ))}
        </div>

        <Link
          href="/services"
          className="mt-8 inline-flex items-center gap-2 text-sm text-ink/70 sm:hidden"
        >
          See all services
          <ArrowRight size={16} strokeWidth={1.5} />
        </Link>
      </section>
    </main>
  );
}