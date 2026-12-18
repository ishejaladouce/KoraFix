import { HardHat, Store } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState, PageHeader } from "@/components/ui/layout";

/** When an account has no fundi or shop linked to it (for example, staff) */
export function NoProfile({ portal, isAdmin }: { portal: "fundi" | "shop"; isAdmin: boolean }) {
  const fundi = portal === "fundi";
  return (
    <>
      <PageHeader eyebrow={fundi ? "Fundi portal" : "Shop portal"} title={fundi ? "For our fundis" : "For our partner shops"} />
      <div className="mt-10">
        <EmptyState
          icon={fundi ? HardHat : Store}
          title={isAdmin ? "You are logged in as KoFi staff" : `No ${portal} is linked to your account`}
          action={
            isAdmin ? (
              <ButtonLink href={fundi ? "/admin/fundis" : "/admin/shops"}>
                {fundi ? "See all fundis" : "See all shops"}
              </ButtonLink>
            ) : (
              <ButtonLink href="/contact">Contact KoFi</ButtonLink>
            )
          }
        >
          {isAdmin
            ? `Each ${portal} sees their own page here. You manage them in the admin area.`
            : "Contact us and we will connect it for you."}
        </EmptyState>
      </div>
    </>
  );
}
