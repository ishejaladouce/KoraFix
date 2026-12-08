import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";

const promises = [
  { title: "Verified", text: "Every fundi is checked" },
  { title: "Fixed prices", text: "Know the cost first" },
  { title: "MoMo & Airtel", text: "Pay the easy way" },
];

export default function Home() {
  return (
    <main>
      <section className="mx-auto grid max-w-7xl gap-12 px-5 py-14 sm:px-8 md:grid-cols-2 md:items-center md:py-20">
        {/* Text */}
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

        {/* Photo + floating card */}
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
    </main>
  );
}