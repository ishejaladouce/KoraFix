import type { Metadata } from "next";
import { MessagePage } from "@/components/message-page";
import { ButtonLink } from "@/components/ui/button";
import { getT } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Page not found") };
}

export default async function NotFound() {
  const t = await getT();
  return (
    <MessagePage
      code="404"
      title={t("We can't find this page")}
      actions={
        <>
          <ButtonLink href="/">{t("Back to home")}</ButtonLink>
          <ButtonLink href="/services" variant="outline">
            {t("See services")}
          </ButtonLink>
        </>
      }
    >
      {t("The link may be old or mistyped. Everything else still works.")}
    </MessagePage>
  );
}
