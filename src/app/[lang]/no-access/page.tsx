import { Suspense } from "react";
import type { Metadata } from "next";
import { MessagePage } from "@/components/message-page";
import { ButtonLink } from "@/components/ui/button";
import { getT } from "@/i18n/server";
import { homeFor } from "@/lib/applications";
import { requireUser } from "@/lib/session";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("This page is not for your account"), robots: { index: false } };
}

/** Logged in, but the page belongs to another type of account */
export default async function NoAccessPage() {
  const t = await getT();
  return (
    <MessagePage
      title={t("This page is not for your account")}
      actions={
        <>
          <Suspense fallback={<span className="h-12 w-36 animate-pulse rounded-full bg-faint" />}>
            <MyPage />
          </Suspense>
          <ButtonLink href="/contact" variant="outline">
            {t("Contact KoFi")}
          </ButtonLink>
        </>
      }
    >
      {t("You don't have access to it. If you think you should, tell us and we will help.")}
    </MessagePage>
  );
}

async function MyPage() {
  const t = await getT();
  const user = await requireUser("/no-access");
  return <ButtonLink href={await homeFor(user)}>{t("Go to my page")}</ButtonLink>;
}
