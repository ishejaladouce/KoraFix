import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { CircleX, Hourglass, Mail, Phone } from "lucide-react";
import { AutoRefresh } from "@/components/auto-refresh";
import { Progress } from "@/components/progress";
import { ButtonLink } from "@/components/ui/button";
import { IconTile, Page, Skeleton, cardClass } from "@/components/ui/layout";
import { getT } from "@/i18n/server";
import { getApplication } from "@/lib/applications";
import { EMAIL, PHONE, PHONE_LINK } from "@/lib/contact";
import { HOME_FOR_ROLE } from "@/lib/roles";
import { requireUser } from "@/lib/session";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Your application"), robots: { index: false } };
}

const contactLink =
  "inline-flex min-h-10 items-center gap-2 font-medium underline decoration-fg/30 underline-offset-4 hover:decoration-fg";

export default function ApplicationPage() {
  return (
    <Page>
      <div className="mx-auto max-w-2xl">
        <Suspense fallback={<Skeleton className="h-[30rem]" />}>
          <Status />
        </Suspense>
      </div>
    </Page>
  );
}

/** For people who applied as a fundi or shop and are still waiting, or were refused */
async function Status() {
  const t = await getT();
  const user = await requireUser("/application");
  const application = await getApplication(user);
  if (!application) redirect(HOME_FOR_ROLE[user.role]);

  const waiting = application.status === "PENDING";
  const fundi = application.kind === "fundi";
  return (
    <div className={`${cardClass} animate-rise p-6 sm:p-10`}>
      {waiting && <AutoRefresh />}
      <IconTile icon={waiting ? Hourglass : CircleX} className="h-14 w-14" />
      <h1 className="mt-6 text-4xl leading-[1.08] sm:text-5xl">
        {waiting ? t("Your application is being reviewed") : t("Your application was not approved")}
      </h1>
      <p className="mt-5 max-w-lg text-lg leading-relaxed text-fg/75">
        {!waiting
          ? t("We could not approve it this time. Contact us if you think this is a mistake, or if you have new documents.")
          : fundi
            ? t("We are checking your ID and skills, and will call you within 3 working days. Once you are approved, your job offers open here.")
            : t("We are checking your shop, and will call you within 3 working days. Once you are approved, you can add your products here.")}
      </p>
      {waiting && (
        <div className="mt-9">
          <Progress steps={[t("Sent"), t("In review"), t("Approved")]} current={1} />
        </div>
      )}
      <div className="mt-9 border-t border-fg/10 pt-6">
        <p className="text-fg/70">{t("Questions? Talk to us:")}</p>
        <div className="mt-1.5 flex flex-wrap gap-x-7">
          {PHONE_LINK && (
            <a href={PHONE_LINK} className={contactLink}>
              <Phone className="h-4 w-4" aria-hidden="true" />
              {PHONE}
            </a>
          )}
          <a href={`mailto:${EMAIL}`} className={contactLink}>
            <Mail className="h-4 w-4" aria-hidden="true" />
            {EMAIL}
          </a>
        </div>
      </div>
      <div className="mt-8 flex flex-wrap gap-3">
        <ButtonLink href="/services">{t("Book a repair")}</ButtonLink>
        <ButtonLink href="/account" variant="outline">
          {t("My bookings")}
        </ButtonLink>
      </div>
    </div>
  );
}
