import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Clock, Package, ShieldCheck, Wallet } from "lucide-react";
import { BookingForm } from "@/components/booking-form";
import { Eyebrow, IconTile, Page, Skeleton, cardClass } from "@/components/ui/layout";
import { formatRwf } from "@/lib/format";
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
  if (!service) return { title: "Service not found" };
  return {
    title: service.title,
    description: `${service.description} ${formatRwf(service.price)}, fixed price in Kigali.`,
  };
}

const promises = [
  {
    icon: ShieldCheck,
    title: "A verified fundi",
    text: "We check the ID and skills of every fundi before their first job.",
  },
  {
    icon: Wallet,
    title: "No payment now",
    text: "Pay with MoMo or Airtel Money once a fundi accepts. KoFi holds the money until you share your completion code.",
  },
];

export default function ServicePage({ params }: Props) {
  return (
    <Page>
      <Link
        href="/services"
        className="inline-flex min-h-10 items-center gap-1.5 text-sm text-ink/70 hover:text-ink"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        All services
      </Link>
      <Suspense fallback={<ServiceSkeleton />}>
        <ServiceDetails params={params} />
      </Suspense>
    </Page>
  );
}

async function ServiceDetails({ params }: Props) {
  const { slug } = await params;
  const [service, services] = await Promise.all([getServiceBySlug(slug), getServices()]);
  if (!service?.active) notFound();

  const related = services
    .filter((item) => item.slug !== service.slug)
    .sort((a, b) => Number(b.category === service.category) - Number(a.category === service.category))
    .slice(0, 3);

  return (
    <>
      <div className="mt-5 grid items-start gap-10 lg:grid-cols-[1fr_26rem] lg:gap-16">
        <div className="animate-rise">
          <Eyebrow>{service.category}</Eyebrow>
          <h1 className="mt-3 text-4xl leading-[1.08] md:text-5xl">{service.title}</h1>
          <p className="mt-4 max-w-xl text-lg leading-relaxed text-ink/70">{service.description}</p>
          <p className="mt-5 flex items-center gap-2 text-ink/70">
            <Clock className="h-4 w-4" aria-hidden="true" />
            {service.duration}
          </p>

          <ul className="mt-10 hidden max-w-xl gap-6 lg:grid">
            <Promises />
          </ul>
        </div>

        <div className="lg:sticky lg:top-24">
          <BookingForm slug={service.slug} title={service.title} price={service.price} />
        </div>

        <ul className="grid gap-6 lg:hidden">
          <Promises />
        </ul>
      </div>

      {related.length > 0 && (
        <section className="mt-20">
          <h2 className="text-2xl md:text-3xl">Other quick fixes</h2>
          <ul className="mt-6 grid gap-4 sm:grid-cols-3">
            {related.map((item) => (
              <li key={item.slug}>
                <Link
                  href={`/services/${item.slug}`}
                  className={`${cardClass} group flex h-full items-center justify-between gap-4 p-5 transition hover:border-ink/30 hover:shadow-soft`}
                >
                  <span>
                    <span className="block font-medium">{item.title}</span>
                    <span className="mt-1 block text-sm text-ink/65">{formatRwf(item.price)}</span>
                  </span>
                  <ArrowRight
                    className="h-4 w-4 shrink-0 text-ink/50 transition group-hover:translate-x-1 group-hover:text-ink"
                    aria-hidden="true"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

function ServiceSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading"
      className="mt-5 grid items-start gap-10 lg:grid-cols-[1fr_26rem] lg:gap-16"
    >
      <div>
        <Skeleton className="h-3 w-24 rounded-full" />
        <Skeleton className="mt-5 h-12 w-80 max-w-full" />
        <Skeleton className="mt-4 h-20 max-w-xl" />
      </div>
      <Skeleton className="h-[32rem]" />
    </div>
  );
}

function Promises() {
  return (
    <>
      {promises.map(({ icon, title, text }) => (
        <li key={title} className="flex gap-4">
          <IconTile icon={icon} />
          <div>
            <p className="font-medium">{title}</p>
            <p className="mt-0.5 leading-relaxed text-ink/70">{text}</p>
          </div>
        </li>
      ))}
      <li className="flex gap-4">
        <IconTile icon={Package} />
        <div>
          <p className="font-medium">Materials are separate</p>
          <p className="mt-0.5 leading-relaxed text-ink/70">
            Need parts or paint?{" "}
            <Link href="/materials" className="font-medium text-ink underline underline-offset-4">
              Order from a partner shop
            </Link>
            .
          </p>
        </div>
      </li>
    </>
  );
}
