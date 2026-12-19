import { LogoMark } from "@/components/logo";
import { Dots } from "@/components/ui/layout";

/** Full-page message, used for "not found" and errors */
export function MessagePage({
  title,
  children,
  actions,
  code,
}: {
  title: string;
  children: React.ReactNode;
  actions: React.ReactNode;
  code?: string;
}) {
  return (
    <main className="relative isolate flex min-h-[78dvh] flex-col items-center justify-center overflow-clip px-5 py-24 text-center">
      <Dots />
      {code ? (
        <p
          aria-hidden="true"
          className="animate-rise bg-linear-to-b from-fg to-fg/5 bg-clip-text font-heading text-[9rem] leading-none font-semibold tracking-tighter text-transparent sm:text-[15rem]"
        >
          {code}
        </p>
      ) : (
        <LogoMark className="h-16 w-16 animate-rise" />
      )}
      <h1 className="mt-6 max-w-2xl animate-rise text-4xl leading-[1.08] [animation-delay:80ms] md:text-6xl">{title}</h1>
      <p className="mt-5 max-w-md animate-rise text-lg leading-relaxed text-fg/70 [animation-delay:140ms]">{children}</p>
      <div className="mt-9 flex animate-rise flex-wrap justify-center gap-3 [animation-delay:200ms]">{actions}</div>
    </main>
  );
}
