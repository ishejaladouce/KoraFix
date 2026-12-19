import { PenLine } from "lucide-react";
import { RateJob } from "@/components/rate-job";
import { ButtonLink } from "@/components/ui/button";
import { IconTile } from "@/components/ui/layout";
import { firstName } from "@/lib/format";
import { getReviewChance } from "@/lib/queries/reviews";
import { getCurrentUser } from "@/lib/session";

/**
 * On a fundi's page. Customers with a finished job write their review right here.
 * Everyone else sees how they can, so only real customers can review.
 */
export async function WriteReview({ fundi }: { fundi: { id: string; name: string } }) {
  const user = await getCurrentUser();
  const name = firstName(fundi.name);

  if (!user) {
    return (
      <Invite
        title={`Has ${name} worked for you?`}
        text="Log in to write your review."
        action={<ButtonLink href={`/login?next=/fundis/${fundi.id}`}>Log in to review</ButtonLink>}
      />
    );
  }

  const { isSelf, jobId, reviewed } = await getReviewChance(user.id, fundi.id);
  if (isSelf) return null;
  if (jobId) return <RateJob key={jobId} jobId={jobId} fundiName={name} />;
  return reviewed ? (
    <Invite title="Thank you for your review" text={`Book ${name}'s skills again any time.`} action={<ButtonLink href="/services" variant="outline">Book a repair</ButtonLink>} />
  ) : (
    <Invite
      title="Want to write a review?"
      text={`You can review ${name} as soon as they finish a job for you.`}
      action={<ButtonLink href="/services">Book a repair</ButtonLink>}
    />
  );
}

function Invite({ title, text, action }: { title: string; text: string; action: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-5 rounded-3xl border border-fg/15 bg-faint p-6 sm:p-8">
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
