export default function Loading() {
  return (
    <main className="mx-auto max-w-7xl px-5 py-14 sm:px-8 md:py-20">
      <div className="h-3 w-24 animate-pulse rounded-full bg-ink/10" />
      <div className="mt-6 h-12 w-2/3 animate-pulse rounded-xl bg-ink/10" />
      <div className="mt-4 h-4 w-1/3 animate-pulse rounded-full bg-ink/10" />
      <div className="mt-10 grid gap-4 sm:grid-cols-3">
        <div className="h-40 animate-pulse rounded-2xl bg-ink/5" />
        <div className="h-40 animate-pulse rounded-2xl bg-ink/5" />
        <div className="h-40 animate-pulse rounded-2xl bg-ink/5" />
      </div>
    </main>
  );
}