import { Suspense } from "react";
import type { Metadata } from "next";
import { QuoteForm } from "@/components/quote-form";
import { StepList } from "@/components/ui/aside";
import { Page, PageHeader, Skeleton } from "@/components/ui/layout";
import { getT } from "@/i18n/server";
import { requireUser } from "@/lib/session";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return {
    title: t("Get a free quote"),
    description: t("Describe the job and verified fundis in Kigali will send you their prices."),
  };
}

export default async function QuotePage() {
  const t = await getT();
  return (
    <Page className="grid items-start gap-10 lg:grid-cols-[1fr_33rem] lg:gap-16">
      <div className="lg:sticky lg:top-24">
        <PageHeader eyebrow={t("Get a quote")} title={t("Bigger job? Compare prices first.")}>
          {t("For work without a fixed price, like painting a house or new pipes.")}
        </PageHeader>
        <div className="mt-8">
          <StepList
            steps={[
              t("Describe the job and where you are."),
              t("Verified fundis near you send their prices."),
              t("Compare, and accept the one you like."),
              t("Pay safely. KoFi holds the money until the job is done."),
            ]}
          />
        </div>
      </div>
      <Suspense fallback={<Skeleton className="h-[36rem]" />}>
        <Form />
      </Suspense>
    </Page>
  );
}

/** Only for people who are logged in: the prices arrive in their account */
async function Form() {
  await requireUser("/quote");
  return <QuoteForm />;
}
