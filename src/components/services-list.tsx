"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, Clock, Search } from "lucide-react";
import { categories, formatRwf } from "@/data/services";

type ServiceItem = {
  slug: string;
  title: string;
  category: string;
  description: string;
  price: number;
  duration: string;
};

type Props = {
  services: ServiceItem[];
  initialCategory?: string;
  initialQuery?: string;
};

export function ServicesList({ services, initialCategory, initialQuery }: Props) {
  const startCategory =
    categories.find((c) => c.toLowerCase() === initialCategory?.toLowerCase()) ??
    "All";

  const [category, setCategory] = useState<string>(startCategory);
  const [query, setQuery] = useState(initialQuery ?? "");

  const filtered = useMemo(() => {
    const words = query.trim().toLowerCase();
    return services.filter((service) => {
      const inCategory = category === "All" || service.category === category;
      const text = `${service.title} ${service.description} ${service.category}`.toLowerCase();
      return inCategory && (!words || text.includes(words));
    });
  }, [services, category, query]);

  // Keep the link shareable, e.g. /services?category=plumbing
  function updateUrl(nextCategory: string, nextQuery: string) {
    const params = new URLSearchParams();
    if (nextCategory !== "All") params.set("category", nextCategory.toLowerCase());
    if (nextQuery.trim()) params.set("q", nextQuery.trim());
    const search = params.toString();
    window.history.replaceState(null, "", search ? `/services?${search}` : "/services");
  }

  function chooseCategory(next: string) {
    setCategory(next);
    updateUrl(next, query);
  }

  function changeQuery(next: string) {
    setQuery(next);
    updateUrl(category, next);
  }

  return (
    <div className="mt-10">
      {/* Search */}
      <div className="flex h-12 max-w-md items-center rounded-full border border-ink/15 bg-white pl-5 focus-within:border-ink/40">
        <Search className="h-4 w-4 shrink-0 text-ink/40" aria-hidden="true" />
        <label htmlFor="service-search" className="sr-only">
          Search services
        </label>
        <input
          id="service-search"
          type="search"
          value={query}
          onChange={(event) => changeQuery(event.target.value)}
          placeholder="Search, e.g. leaking tap"
          className="h-full min-w-0 flex-1 bg-transparent px-3 text-base outline-none placeholder:text-ink/45"
        />
      </div>

      {/* Category chips */}
      <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="Filter by category">
        {["All", ...categories].map((item) => {
          const active = category === item;
          return (
            <button
              key={item}
              type="button"
              onClick={() => chooseCategory(item)}
              aria-pressed={active}
              className={`rounded-full px-4 py-2 text-sm transition-colors ${
                active
                  ? "bg-ink text-white"
                  : "border border-ink/15 bg-white text-ink/70 hover:border-ink/40 hover:text-ink"
              }`}
            >
              {item}
            </button>
          );
        })}
      </div>

      <p className="mt-6 text-sm text-ink/60" aria-live="polite">
        {filtered.length} {filtered.length === 1 ? "service" : "services"}
      </p>

      {/* Results */}
      {filtered.length > 0 ? (
        <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((service) => (
            <li key={service.slug}>
              <Link
                href={`/services/${service.slug}`}
                className="group flex h-full flex-col rounded-2xl border border-ink/10 bg-white p-6 transition hover:border-ink/40"
              >
                <span className="text-xs font-medium tracking-[0.14em] text-taupe uppercase">
                  {service.category}
                </span>
                <h2 className="mt-3 text-xl">{service.title}</h2>
                <p className="mt-1 text-sm leading-relaxed text-ink/60">
                  {service.description}
                </p>
                <div className="mt-auto flex items-end justify-between pt-6">
                  <div>
                    <p className="font-medium">{formatRwf(service.price)}</p>
                    <p className="mt-1 flex items-center gap-1.5 text-sm text-ink/60">
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      {service.duration}
                    </p>
                  </div>
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-beige transition group-hover:bg-ink group-hover:text-white">
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-4 rounded-2xl bg-beige p-8 text-center">
          <p className="font-medium">No fixed-price service matches “{query}”.</p>
          <p className="mt-1 text-ink/70">Describe the problem and fundis will send you prices.</p>
          <Link
            href="/quote"
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-medium text-white"
          >
            Get a free quote
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      )}
    </div>
  );
}