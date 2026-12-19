import { Page, Skeleton } from "@/components/ui/layout";
import { getT } from "@/i18n/server";

export default async function OrderLoading() {
  const t = await getT();
  return (
    <Page className="max-w-5xl">
      <div role="status" aria-label={t("Loading your order")}>
        <Skeleton className="h-3 w-40 rounded-full" />
        <Skeleton className="mt-6 h-12 w-96 max-w-full" />
        <div className="mt-10 grid gap-6 lg:grid-cols-[1fr_360px]">
          <div className="grid gap-6">
            <Skeleton className="h-64" />
            <Skeleton className="h-56" />
          </div>
          <Skeleton className="h-80" />
        </div>
      </div>
    </Page>
  );
}
