import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ServicesList } from "@/components/services-list";
import { getServices } from "@/lib/queries/services";

export const metadata: Metadata = {
  title: "Services",
  description: "Fixed-price home repairs in Kigali by verified fundis.",
};

type Props = {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

export default function ServicesPage({ searchParams }: Props) {
  return (
    <main className="mx-auto max-w-6xl px-6 pt-12 pb-24 md:pt-16">
      <p className="text-xs font-medium tracking-[0.18em] text-taupe uppercase">
        Services
      </p>
      <h1 className="mt-2 text-4xl md:text-5xl">Fixed prices, no surprises</h1>
      <p className="mt-4 max-w-xl text-lg leading-relaxed text-ink/70">
        Pick a common fix and book a verified fundi. Need something bigger?{" "}
        <Link
          href="/quote"
          className="font-medium text-ink underline decoration-ink/30 underline-offset-4 hover:decoration-ink"
        >
          Get a free quote
        </Link>
        .
      </p>

      <Suspense fallback={<ServicesSkeleton />}>
        <ServicesResults searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function ServicesResults({ searchParams }: Props) {
  const params = await searchParams;
  const category = typeof params.category === "string" ? params.category : "";
  const query = typeof params.q === "string" ? params.q : "";
  const services = await getServices();

  return (
    <ServicesList
      services={services.map((service) => ({
        slug: service.slug,
        title: service.title,
        category: service.category,
        description: service.description,
        price: service.price,
        duration: service.duration,
      }))}
      initialCategory={category}
      initialQuery={query}
    />
  );
}

function ServicesSkeleton() {
  return (
    <div className="mt-10">
      <div className="h-12 max-w-md animate-pulse rounded-full bg-beige" />
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="h-44 animate-pulse rounded-2xl bg-beige" />
        ))}
      </div>
    </div>
  );
}