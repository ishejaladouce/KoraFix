import { Page, PageHeader } from "@/components/ui/layout";

/** Long text in short sections: privacy and terms */
export function TextPage({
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
  return (
    <Page>
      <PageHeader eyebrow={eyebrow} title={title}>
        {intro}
      </PageHeader>
      <div className="mt-12 grid max-w-2xl gap-10">
        {sections.map((section) => (
          <section key={section.title}>
            <h2 className="text-2xl">{section.title}</h2>
            <ul className="mt-4 grid gap-3">
              {section.body.map((item, index) => (
                <li key={index} className="border-l-2 border-beige pl-4 leading-relaxed text-ink/80">
                  {item}
                </li>
              ))}
            </ul>
          </section>
        ))}
        <p className="text-sm text-ink/65">Last updated: December 2026</p>
      </div>
    </Page>
  );
}
