import { HardHat, Store } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState, PageHeader } from "@/components/ui/layout";
import { getT } from "@/i18n/server";

/** When an account has the right role, but no fundi or shop is linked to it */
export async function NoProfile({ portal }: { portal: "fundi" | "shop" }) {
  const t = await getT();
  const fundi = portal === "fundi";
  return (
    <>
      <PageHeader
        eyebrow={fundi ? t("Fundi portal") : t("Shop portal")}
        title={fundi ? t("For our fundis") : t("For our partner shops")}
      />
      <div className="mt-10">
        <EmptyState
          icon={fundi ? HardHat : Store}
          title={fundi ? t("No fundi is linked to your account") : t("No shop is linked to your account")}
          action={<ButtonLink href="/contact">{t("Contact us")}</ButtonLink>}
        >
          {t("Contact us and we will connect it for you.")}
        </EmptyState>
      </div>
    </>
  );
}
