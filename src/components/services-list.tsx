"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, Clock, Hammer, Search } from "lucide-react";
import { CategoryIcon } from "@/components/category-icon";
import { Button, ButtonLink } from "@/components/ui/button";
import { chipClass } from "@/components/ui/form";
import { Dots, EmptyState, cardClass } from "@/components/ui/layout";
import { formatRwf } from "@/lib/format";
import { useT } from "@/i18n/client";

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
  const t = useT();
  const categories = [...new Set(services.map((service) => service.category))];
  const startCategory =
    categories.find((item) => item.toLowerCase() === initialCategory?.toLowerCase()) ?? "All";
  const [category, setCategory] = useState<string>(startCategory);
  const [query, setQuery] = useState(initialQuery ?? "");

  const filtered = useMemo(() => {
    const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return services.filter((service) => {
      // The type of work can be searched in English and in their own language
      const text = [service.title, service.description, service.category, t.say(service.category)].join(" ").toLowerCase();
      return (
        (category === "All" || service.category === category) &&
        words.every((word) => text.includes(word))
      );
    });
  }, [services, category, query, t]);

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

  if (services.length === 0) {
    return (
      <div className="mt-14">
        <EmptyState
          icon={Hammer}
          title={t("Services coming soon")}
          action={<ButtonLink href="/quote">{t("Get a free quote")}</ButtonLink>}
        >
          {t("We are setting our fixed prices. Need something now? Describe it, and fundis send you their price.")}
        </EmptyState>
      </div>
    );
  }

  return (
    <div className="mt-12">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex h-14 w-full max-w-md items-center rounded-full border border-fg/25 bg-surface pl-5 transition hover:border-fg/50 focus-within:border-fg focus-within:ring-4 focus-within:ring-fg/12">
          <Search className="h-5 w-5 shrink-0 text-fg/65" aria-hidden="true" />
          <label htmlFor="service-search" className="sr-only">
            {t("Search services")}
          </label>
          <input
            id="service-search"
            type="search"
            value={query}
            onChange={(event) => change(category, event.target.value)}
            placeholder={t("What needs fixing?")}
            className="h-full min-w-0 flex-1 rounded-r-full bg-transparent px-3 text-base placeholder:text-fg/60"
          />
        </div>

        <div className="flex flex-wrap gap-2" role="group" aria-label={t("Filter by category")}>
          {["All", ...categories].map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => change(item, query)}
              aria-pressed={category === item}
              className={chipClass(category === item)}
            >
              {t.say(item)}
            </button>
          ))}
        </div>
      </div>

      <p className="mt-10 text-sm text-fg/65" aria-live="polite">
        {t.count(filtered.length, "{} service", "{} services")}
      </p>

      {filtered.length > 0 ? (
        <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((service) => (
            <li key={service.slug}>
              <Link
                href={`/services/${service.slug}`}
                className={`${cardClass} flip group flex h-full min-h-72 flex-col p-6 sm:p-7`}
              >
                <span className="flex items-center justify-between gap-3 text-sm text-fg/65">
                  <span className="flex items-center gap-2.5">
                    <CategoryIcon category={service.category} />
                    {t.say(service.category)}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    {t.say(service.duration)}
                  </span>
                </span>
                <h2 className="mt-9 text-3xl leading-tight">{service.title}</h2>
                <p className="mt-2.5 leading-relaxed text-fg/70">{service.description}</p>
                <span className="mt-auto flex items-end justify-between pt-9">
                  <span>
                    <span className="block text-xs text-fg/65">{t("Fixed price")}</span>
                    <span className="mt-0.5 block font-heading text-2xl font-medium tracking-tight">
                      {formatRwf(service.price)}
                    </span>
                  </span>
                  <span className="flex h-11 w-11 items-center justify-center rounded-full border border-fg/20 transition duration-300 group-hover:bg-fg group-hover:text-bg">
                    <ArrowRight className="h-5 w-5 transition duration-300 group-hover:-rotate-45" aria-hidden="true" />
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-4">
          <EmptyState
            icon={Search}
            title={query.trim() ? t("No fixed price for “{}”", query.trim()) : t("Nothing here yet")}
            action={
              <>
                <ButtonLink href="/quote">{t("Get a free quote")}</ButtonLink>
                <Button variant="outline" onClick={() => change("All", "")}>
                  {t("Show all services")}
                </Button>
              </>
            }
          >
            {t("Describe the problem and fundis will send you their prices.")}
          </EmptyState>
        </div>
      )}

      {filtered.length > 0 && (
        <div className="theme-light relative isolate mt-16 flex flex-wrap items-center justify-between gap-8 overflow-hidden rounded-3xl p-8 sm:p-12">
          <Dots />
          <div>
            <h2 className="text-4xl sm:text-5xl">{t("Is your job bigger?")}</h2>
            <p className="mt-3 max-w-md text-lg text-fg/75">
              {t("Describe it once, and compare prices from several fundis.")}
            </p>
          </div>
          <ButtonLink href="/quote" size="lg">
            {t("Get a free quote")}
          </ButtonLink>
        </div>
      )}
    </div>
  );
}
