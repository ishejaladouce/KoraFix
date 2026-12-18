import type { Metadata } from "next";
import { QuoteForm } from "@/components/quote-form";
import { StepList } from "@/components/ui/aside";
import { Page, PageHeader } from "@/components/ui/layout";

export const metadata: Metadata = {
  title: "Get a free quote",
  description: "Describe the job and verified fundis in Kigali will send you their prices.",
};

export default function QuotePage() {
  return (
    <Page className="grid items-start gap-10 lg:grid-cols-[1fr_33rem] lg:gap-16">
      <div className="lg:sticky lg:top-24">
        <PageHeader eyebrow="Get a quote" title="Bigger job? Compare prices first.">
          For work without a fixed price, like painting a house or new pipes.
        </PageHeader>
        <div className="mt-8">
          <StepList
            steps={[
              "Describe the job and where you are.",
              "Verified fundis near you send their prices.",
              "Compare, and accept the one you like.",
              "Pay safely. KoFi holds the money until the job is done.",
            ]}
          />
        </div>
      </div>
      <QuoteForm />
    </Page>
  );
}
