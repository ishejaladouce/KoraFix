"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, Clock, Search } from "lucide-react";
import { CategoryIcon } from "@/components/category-icon";
import { Button, ButtonLink } from "@/components/ui/button";
import { chipClass } from "@/components/ui/form";
import { EmptyState, cardClass } from "@/components/ui/layout";
import { categories } from "@/data/services";
import { formatRwf, plural } from "@/lib/format";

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
    categories.find((item) => item.toLowerCase() === initialCategory?.toLowerCase()) ?? "All";
  const [category, setCategory] = useState<string>(startCategory);
  const [query, setQuery] = useState(initialQuery ?? "");

  const filtered = useMemo(() => {
    const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return services.filter((service) => {
      const text = `${service.title} ${service.description} ${service.category}`.toLowerCase();
      return (
        (category === "All" || service.category === category) &&
        words.every((word) => text.includes(word))
      );
    });
  }, [services, category, query]);

  // Keeps the link shareable, e.g. /services?category=plumbing
  function change(nextCategory: string, nextQuery: string) {
    setCategory(nextCategory);
    setQuery(nextQuery);
    const params = new URLSearchParams();
    if (nextCategory !== "All") params.set("category", nextCategory.toLowerCase());
    if (nextQuery.trim()) params.set("q", nextQuery.trim());
    const search = params.toString();
    window.history.replaceState(null, "", search ? `/services?${search}` : "/services");
  }

  return (
    <div className="mt-10">
      <div className="flex h-14 max-w-md items-center rounded-full border border-ink/15 bg-white pl-5 transition hover:border-ink/30 focus-within:border-ink focus-within:ring-4 focus-within:ring-beige">
        <Search className="h-5 w-5 shrink-0 text-ink/60" aria-hidden="true" />
        <label htmlFor="service-search" className="sr-only">
          Search services
        </label>
        <input
          id="service-search"
          type="search"
          value={query}
          onChange={(event) => change(category, event.target.value)}
          placeholder="Search, like leaking tap"
          className="h-full min-w-0 flex-1 rounded-r-full bg-transparent px-3 text-base placeholder:text-ink/55"
        />
      </div>

      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Filter by category">
        {["All", ...categories].map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => change(item, query)}
            aria-pressed={category === item}
            className={chipClass(category === item)}
          >
            {item}
          </button>
        ))}
      </div>

      <p className="mt-8 text-sm text-ink/65" aria-live="polite">
        {plural(filtered.length, "service")}
      </p>

      {filtered.length > 0 ? (
        <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((service) => (
            <li key={service.slug}>
              <Link
                href={`/services/${service.slug}`}
                className={`${cardClass} group flex h-full flex-col p-6 transition duration-300 hover:-translate-y-1 hover:border-ink/30 hover:shadow-lift`}
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-beige transition duration-300 group-hover:bg-ink group-hover:text-white">
                    <CategoryIcon category={service.category} />
                  </span>
                  <span className="flex items-center gap-1.5 text-sm text-ink/65">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    {service.duration}
                  </span>
                </div>
                <h2 className="mt-5 text-xl">{service.title}</h2>
                <p className="mt-1.5 leading-relaxed text-ink/65">{service.description}</p>
                <div className="mt-auto flex items-center justify-between pt-6">
                  <p className="font-heading text-xl font-semibold">{formatRwf(service.price)}</p>
                  <ArrowRight
                    className="h-5 w-5 text-ink/50 transition group-hover:translate-x-1 group-hover:text-ink"
                    aria-hidden="true"
                  />
                </div>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-4">
          <EmptyState
            icon={Search}
            title={query.trim() ? `No fixed price for “${query.trim()}”` : "Nothing here yet"}
            action={
              <>
                <ButtonLink href="/quote">Get a free quote</ButtonLink>
                <Button variant="outline" onClick={() => change("All", "")}>
                  Show all services
                </Button>
              </>
            }
          >
            Describe the problem and fundis will send you their prices.
          </EmptyState>
        </div>
      )}

      {filtered.length > 0 && (
        <div className="mt-14 flex flex-wrap items-center justify-between gap-6 rounded-3xl bg-beige p-7 sm:p-10">
          <div>
            <h2 className="text-2xl">Is your job bigger?</h2>
            <p className="mt-2 max-w-md text-ink/75">
              Describe it once, and compare prices from several fundis.
            </p>
          </div>
          <ButtonLink href="/quote" variant="outline">
            Get a free quote
          </ButtonLink>
        </div>
      )}
    </div>
  );
}
