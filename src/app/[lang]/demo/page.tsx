import { existsSync } from "node:fs";
import { join } from "node:path";
import type { Metadata } from "next";
import { Walkthrough } from "@/components/demo/walkthrough";
import { ButtonLink } from "@/components/ui/button";
import { Dots, Page, PageHeader } from "@/components/ui/layout";
import { getT } from "@/i18n/server";

/*
  TODO (Ladouce): record your screen (TESTING.md has a 3-minute script) and save the
  video as public/videos/kofi-demo.mp4. After the next build it appears here by itself.
  Keep it under 50 MB, so it also opens quickly on a phone.
*/
const hasVideo = existsSync(join(process.cwd(), "public", "videos", "kofi-demo.mp4"));

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return {
    title: t("See how KoFi works"),
    description: t("A 3-minute tour of KoFi for customers, fundis, shops and staff."),
  };
}

export default async function DemoPage() {
  const t = await getT();
  return (
    <Page>
      <PageHeader eyebrow={t("3-minute demo")} title={t("See how KoFi works")}>
        {t("Four short stories: the customer, the fundi, the shop and the KoFi team.")}
      </PageHeader>
      {hasVideo && (
        <video
          controls
          playsInline
          preload="metadata"
          src="/videos/kofi-demo.mp4"
          aria-label={t("Video: how KoFi works")}
          className="mt-12 aspect-video w-full rounded-[2rem] border border-fg/12 bg-black shadow-card"
        />
      )}
      <div className="mt-12">
        <Walkthrough />
      </div>
      <section className="theme-light relative isolate mt-16 flex flex-wrap items-center justify-between gap-8 overflow-hidden rounded-3xl p-8 sm:p-12 md:mt-24">
        <Dots />
        <h2 className="max-w-lg text-4xl leading-[1.05] sm:text-5xl">{t("Ready to try it?")}</h2>
        <div className="flex flex-wrap gap-3">
          <ButtonLink href="/services" size="lg">
            {t("Book a repair")}
          </ButtonLink>
          <ButtonLink href="/join" size="lg" variant="outline">
            {t("Join as a fundi")}
          </ButtonLink>
        </div>
      </section>
    </Page>
  );
}
