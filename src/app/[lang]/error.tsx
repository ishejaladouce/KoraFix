"use client";

import { useEffect } from "react";
import { MessagePage } from "@/components/message-page";
import { Button, ButtonLink } from "@/components/ui/button";
import { useT } from "@/i18n/client";

export default function ErrorPage({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  const t = useT();
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <MessagePage
      title={t("Something went wrong")}
      actions={
        <>
          <Button onClick={() => retry()}>{t("Try again")}</Button>
          <ButtonLink href="/contact" variant="outline">
            {t("Get help")}
          </ButtonLink>
        </>
      }
    >
      {t("Sorry, this page had a problem. Please try again. If it keeps happening, tell us.")}
    </MessagePage>
  );
}
