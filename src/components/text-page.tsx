import { Page, PageHeader } from "@/components/ui/layout";
import { getT } from "@/i18n/server";

/** Long text in short sections: privacy and terms */
export async function TextPage({
  eyebrow,
  title,
  intro,
  sections,
}: {
  eyebrow: string;
  title: string;
  intro: string;
  sections: { title: string; body: React.ReactNode[] }[];
}) {
  const t = await getT();
  return (
    <Page>
      <PageHeader eyebrow={eyebrow} title={title}>
        {intro}
      </PageHeader>
      <div className="mt-16 md:mt-24">
        {sections.map((section, index) => (
          <section
            key={section.title}
            className="grid gap-x-10 gap-y-5 border-t border-fg/15 py-10 md:grid-cols-[4rem_1fr_1.6fr] md:py-14"
          >
            <span aria-hidden="true" className="text-sm text-muted tabular-nums">
              0{index + 1}
            </span>
            <h2 className="text-2xl md:text-3xl">{section.title}</h2>
            <ul className="grid max-w-2xl gap-4">
              {section.body.map((item, line) => (
                <li key={line} className="flex gap-4 leading-relaxed text-fg/80">
                  <span aria-hidden="true" className="mt-3 h-px w-4 shrink-0 bg-fg/50" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>
        ))}
        <p className="border-t border-fg/15 pt-6 text-sm text-fg/65">{t("Last updated: December 2026")}</p>
      </div>
    </Page>
  );
}
