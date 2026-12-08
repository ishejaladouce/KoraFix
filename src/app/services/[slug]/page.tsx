import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { BookingForm } from "@/components/booking-form";
import { formatRwf, services } from "@/data/services";

type Props = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return services.map((service) => ({ slug: service.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const service = services.find((item) => item.slug === slug);
  return { title: service ? `${service.title} — KoFi` : "Service — KoFi" };
}

export default async function BookServicePage({ params }: Props) {
  const { slug } = await params;
  const service = services.find((item) => item.slug === slug);

  if (!service) {
    notFound();
  }

  return (
    <main className="mx-auto max-w-6xl px-5 py-14 sm:px-8 md:py-20">
      <Link
        href="/services"
        className="inline-flex items-center gap-2 text-sm text-ink/60 transition-colors hover:text-ink"
      >
        <ArrowLeft size={16} strokeWidth={1.5} />
        All services
      </Link>

      <div className="mt-10 grid gap-12 md:grid-cols-2">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-taupe">
            {service.category}
          </p>
          <h1 className="mt-4 text-5xl leading-[1.05]">{service.title}</h1>
          <p className="mt-4 max-w-md text-ink/60">{service.description}</p>

          <dl className="mt-10 max-w-md space-y-3 border-t border-ink/10 pt-6 text-sm">
            <div className="flex justify-between">
              <dt className="text-ink/60">Fixed price</dt>
              <dd className="font-medium">{formatRwf(service.price)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-ink/60">Time needed</dt>
              <dd className="font-medium">{service.duration}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-ink/60">Payment</dt>
              <dd className="font-medium">MoMo or Airtel Money</dd>
            </div>
          </dl>
        </div>

        <BookingForm
          serviceTitle={service.title}
          price={formatRwf(service.price)}
        />
      </div>
    </main>
  );
}