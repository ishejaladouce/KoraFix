import { PenLine } from "lucide-react";
import { RateJob } from "@/components/rate-job";
import { ButtonLink } from "@/components/ui/button";
import { IconTile } from "@/components/ui/layout";
import { firstName } from "@/lib/format";
import { getReviewChance } from "@/lib/queries/reviews";
import { getCurrentUser } from "@/lib/session";
import { getT } from "@/i18n/server";

/**
 * On a fundi's page. Customers with a finished job write their review right here.
 * Everyone else sees how they can, so only real customers can review.
 */
export async function WriteReview({ fundi }: { fundi: { id: string; name: string } }) {
  const t = await getT();
  const user = await getCurrentUser();
  const name = firstName(fundi.name);

  if (!user) {
    return (
      <Invite
        title={t("Has {} worked for you?", name)}
        text={t("Log in to write your review.")}
        action={<ButtonLink href={`/login?next=/fundis/${fundi.id}`}>{t("Log in to review")}</ButtonLink>}
      />
    );
  }

  const { isSelf, jobId, reviewed } = await getReviewChance(user.id, fundi.id);
  if (isSelf) return null;
  if (jobId) return <RateJob key={jobId} jobId={jobId} fundiName={name} />;
  return reviewed ? (
    <Invite title={t("Thank you for your review")} text={t("Book {}'s skills again any time.", name)} action={<ButtonLink href="/services" variant="outline">{t("Book a repair")}</ButtonLink>} />
  ) : (
    <Invite
      title={t("Want to write a review?")}
      text={t("You can review {} as soon as they finish a job for you.", name)}
      action={<ButtonLink href="/services">{t("Book a repair")}</ButtonLink>}
    />
  );
}

function Invite({ title, text, action }: { title: string; text: string; action: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-5 rounded-3xl border border-fg/10 bg-surface p-6 shadow-card sm:p-8">
      <div className="flex items-center gap-4">
        <IconTile icon={PenLine} />
        <div>
          <h3 className="text-xl">{title}</h3>
          <p className="mt-1 text-fg/70">{text}</p>
        </div>
      </div>
      {action}
    </div>
  );
}
