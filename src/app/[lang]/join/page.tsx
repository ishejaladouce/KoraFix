import type { Metadata } from "next";
import { MapPin, ShieldCheck, Star } from "lucide-react";
import { JoinForm } from "@/components/join-form";
import { ReasonList } from "@/components/ui/aside";
import { Page, PageHeader } from "@/components/ui/layout";
import { getT } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return {
    title: t("Join as a fundi"),
    description: t("Get repair jobs near you in Kigali, with clear prices and safe payment."),
  };
}

export default async function JoinPage() {
  const t = await getT();
  return (
    <Page className="grid items-start gap-10 lg:grid-cols-[1fr_35rem] lg:gap-16">
      <div className="lg:sticky lg:top-24">
        <PageHeader eyebrow={t("For fundis")} title={t("Good work deserves steady jobs")}>
          {t("Join the verified fundis of Kigali. It is free to apply.")}
        </PageHeader>
        <div className="mt-9">
          <ReasonList
            reasons={[
              {
                icon: MapPin,
                title: t("Jobs near you"),
                text: t("See jobs that match your skills, in the areas you choose."),
              },
              {
                icon: ShieldCheck,
                title: t("Safe payment"),
                text: t("KoFi holds the customer's money while you work. It is yours when the job is done."),
              },
              {
                icon: Star,
                title: t("Build your name"),
                text: t("Every good job adds to your rating, so more customers choose you."),
              },
            ]}
          />
        </div>
      </div>
      <JoinForm />
    </Page>
  );
}
