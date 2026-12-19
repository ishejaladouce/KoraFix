import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Page, Skeleton } from "@/components/ui/layout";
import { WelcomeForm } from "@/components/welcome-form";
import { getT } from "@/i18n/server";
import { getApplication, homeFor } from "@/lib/applications";
import { hasRealName } from "@/lib/format";
import { safePath } from "@/lib/safe-path";
import { requireUser } from "@/lib/session";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Complete your profile"), robots: { index: false } };
}

type Props = { searchParams: Promise<{ [key: string]: string | string[] | undefined }> };

/** The first log-in: we only know a phone number, so we ask for a name */
export default function WelcomePage({ searchParams }: Props) {
  return (
    <Page>
      <div className="mx-auto max-w-md">
        <Suspense fallback={<Skeleton className="h-96" />}>
          <Welcome searchParams={searchParams} />
        </Suspense>
      </div>
    </Page>
  );
}

async function Welcome({ searchParams }: Props) {
  const { next } = await searchParams;
  const path = safePath(typeof next === "string" ? next : null);
  const user = await requireUser(path ?? "/dashboard", { nameNeeded: false });
  if (hasRealName(user.name)) redirect(path ?? (await homeFor(user)));
  // Fundis and shops already gave their name when they applied
  const application = await getApplication(user);
  return <WelcomeForm next={path ?? "/dashboard"} name={application?.name} />;
}
