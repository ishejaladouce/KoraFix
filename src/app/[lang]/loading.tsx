import { Page, Skeleton } from "@/components/ui/layout";
import { getT } from "@/i18n/server";

export default async function Loading() {
  const t = await getT();
  return (
    <Page>
      <div role="status" aria-label={t("Loading")}>
        <Skeleton className="h-3 w-24 rounded-full" />
        <Skeleton className="mt-5 h-12 w-96 max-w-full" />
        <Skeleton className="mt-4 h-5 w-72 max-w-full rounded-full" />
        <div className="mt-12 grid gap-4 sm:grid-cols-3">
          {[0, 1, 2].map((item) => (
            <Skeleton key={item} className="h-52" />
          ))}
        </div>
      </div>
    </Page>
  );
}
