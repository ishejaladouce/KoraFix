import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Clock, ShieldCheck, Wallet } from "lucide-react";
import { BookingForm } from "@/components/booking-form";
import { formatRwf } from "@/data/services";
import { getServiceBySlug, getServices } from "@/lib/queries/services";

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  const services = await getServices();
  return services.map((service) => ({ slug: service.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const service = await getServiceBySlug(slug);
  return {
    title: service?.title ?? "Service",
    description: service?.description,
  };
}

export default async function ServicePage({ params }: Props) {
  const { slug } = await params;
  const service = await getServiceBySlug(slug);
  if (!service) notFound();

  return (
    <main className="mx-auto max-w-6xl px-6 pt-10 pb-24 md:pt-14">
      <Link
        href="/services"
        className="inline-flex items-center gap-1.5 text-sm text-ink/60 hover:text-ink"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        All services
      </Link>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_420px] lg:gap-16">
        {/* Details */}
        <div>
          <p className="text-xs font-medium tracking-[0.18em] text-taupe uppercase">
            {service.category}
          </p>
          <h1 className="mt-2 text-4xl md:text-5xl">{service.title}</h1>
          <p className="mt-4 max-w-xl text-lg leading-relaxed text-ink/70">
            {service.description}
          </p>

          <dl className="mt-8 grid max-w-md grid-cols-2 gap-4">
            <div className="rounded-2xl bg-beige p-5">
              <dt className="text-sm text-ink/60">Fixed price</dt>
              <dd className="mt-1 text-2xl font-medium">{formatRwf(service.price)}</dd>
            </div>
            <div className="rounded-2xl bg-beige p-5">
              <dt className="flex items-center gap-1.5 text-sm text-ink/60">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                Time
              </dt>
              <dd className="mt-1 text-2xl font-medium">{service.duration}</dd>
            </div>
          </dl>

          <ul className="mt-8 grid max-w-xl gap-4">
            <li className="flex gap-3">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
              <span className="text-ink/80">
                A <strong className="font-medium text-ink">verified fundi</strong> (ID and
                skills checked) does the job.
              </span>
            </li>
            <li className="flex gap-3">
              <Wallet className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
              <span className="text-ink/80">
                <strong className="font-medium text-ink">No payment now.</strong> Once a fundi
                is confirmed, you pay with MoMo or Airtel Money. KoFi holds the money and
                only pays the fundi after you confirm the job is done.
              </span>
            </li>
          </ul>

          <p className="mt-8 text-sm text-ink/60">
            Materials are not included.{" "}
            <Link href="/materials" className="font-medium text-ink underline underline-offset-4">
              Buy them from a partner shop
            </Link>
            .
          </p>
        </div>

        {/* Booking */}
        <BookingForm slug={service.slug} title={service.title} price={service.price} />
      </div>
    </main>
  );
}