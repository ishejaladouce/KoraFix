"use client";

import { useEffect } from "react";
import { MessagePage } from "@/components/message-page";
import { Button, ButtonLink } from "@/components/ui/button";

export default function ErrorPage({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <MessagePage
      title="Something went wrong"
      actions={
        <>
          <Button onClick={() => retry()}>Try again</Button>
          <ButtonLink href="/contact" variant="outline">
            Get help
          </ButtonLink>
        </>
      }
    >
      Sorry, this page had a problem. Please try again. If it keeps happening, tell us.
    </MessagePage>
  );
}
