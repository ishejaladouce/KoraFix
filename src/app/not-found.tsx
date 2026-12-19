import type { Metadata } from "next";
import { MessagePage } from "@/components/message-page";
import { ButtonLink } from "@/components/ui/button";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <MessagePage
      code="404"
      title="We can't find this page"
      actions={
        <>
          <ButtonLink href="/">Back to home</ButtonLink>
          <ButtonLink href="/services" variant="outline">
            See services
          </ButtonLink>
        </>
      }
    >
      The link may be old or mistyped. Everything else still works.
    </MessagePage>
  );
}
