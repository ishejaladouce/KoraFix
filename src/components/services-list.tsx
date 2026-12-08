"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import {
  categories,
  formatRwf,
  services,
  type Category,
} from "@/data/services";

export function ServicesList() {
  const [active, setActive] = useState<Category | "All">("All");

  const shown =
    active === "All"
      ? services
      : services.filter((service) => service.category === active);

  return (
    <>
      {/* Filter buttons */}
      <div className="mt-10 flex gap-2 overflow-x-auto pb-2">
        {(["All", ...categories] as const).map((category) => (
          <button
            key={category}
            type="button"
            onClick={() => setActive(category)}
            className={`shrink-0 rounded-full px-5 py-2 text-sm transition-colors ${
              active === category
                ? "bg-ink text-cream"
                : "border border-ink/15 text-ink/70 hover:border-ink hover:text-ink"
            }`}
          >
            {category}
          </button>
        ))}
      </div>

      {/* Services */}
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((service) => (
          <Link
            key={service.slug}
            href={`/services/${service.slug}`}
            className="group flex flex-col justify-between rounded-2xl bg-white/60 p-6 transition-colors hover:bg-white"
          >
            <div>
              <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-taupe">
                {service.category}
              </p>
              <h2 className="mt-3 text-2xl">{service.title}</h2>
              <p className="mt-2 text-sm text-ink/60">{service.description}</p>
            </div>

            <div className="mt-8 flex items-end justify-between border-t border-ink/10 pt-4">
              <div>
                <p className="text-sm font-medium">{formatRwf(service.price)}</p>
                <p className="text-xs text-ink/50">{service.duration}</p>
              </div>
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-ink text-cream transition-colors group-hover:bg-ink/85">
                <ArrowUpRight size={16} strokeWidth={1.5} />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </>
  );
}