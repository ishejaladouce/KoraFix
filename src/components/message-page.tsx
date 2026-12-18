import { LogoMark } from "@/components/logo";

/** Full-page message, used for "not found" and errors */
export function MessagePage({
  title,
  children,
  actions,
}: {
  title: string;
  children: React.ReactNode;
  actions: React.ReactNode;
}) {
  return (
    <main className="mx-auto flex max-w-xl animate-rise flex-col items-center px-5 py-24 text-center md:py-36">
      <span className="flex h-28 w-24 items-center justify-center rounded-t-[3rem] rounded-b-2xl bg-beige">
        <LogoMark className="mt-3 h-10 w-10" />
      </span>
      <h1 className="mt-9 text-4xl leading-[1.1] md:text-5xl">{title}</h1>
      <p className="mt-4 max-w-md text-lg leading-relaxed text-ink/70">{children}</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">{actions}</div>
    </main>
  );
}
