import { Suspense } from "react";
import type { Metadata } from "next";
import { ServicesList } from "@/components/services-list";
import { Page, PageHeader, Skeleton } from "@/components/ui/layout";
import { getServices } from "@/lib/queries/services";

export const metadata: Metadata = {
  title: "Fixed-price repairs",
  description: "Fixed-price home repairs in Kigali by verified fundis.",
};

type Props = {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

export default function ServicesPage({ searchParams }: Props) {
  return (
    <Page>
      <PageHeader eyebrow="Services" title="Fixed prices, no surprises">
        Choose a common fix, pick a day, and a verified fundi comes to you.
      </PageHeader>
      <Suspense fallback={<ServicesSkeleton />}>
        <ServicesResults searchParams={searchParams} />
      </Suspense>
    </Page>
  );
}

async function ServicesResults({ searchParams }: Props) {
  const params = await searchParams;
  const category = typeof params.category === "string" ? params.category : "";
  const query = typeof params.q === "string" ? params.q : "";
  const services = await getServices();

  return (
    <ServicesList
      // A new link (for example from the header) starts a fresh filter
      key={`${category}|${query}`}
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
    <div role="status" aria-label="Loading services" className="mt-10">
      <Skeleton className="h-14 max-w-md rounded-full" />
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, index) => (
          <Skeleton key={index} className="h-56" />
        ))}
      </div>
    </div>
  );
}
