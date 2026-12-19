import { FlaskConical } from "lucide-react";
import { paymentMode } from "@/lib/payments";
import { getT } from "@/i18n/server";

/** Says clearly that payments are only practice. Shows nothing in the other modes. */
export async function TestModeNote({ className = "" }: { className?: string }) {
  const t = await getT();
  if (paymentMode() !== "test") return null;
  return (
    <p
      className={`flex w-fit items-center gap-2.5 rounded-full border border-dashed border-fg/35 px-4 py-2 text-sm text-fg/80 ${className}`}
    >
      <FlaskConical className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span>
        <strong className="font-medium text-fg">{t("Payment test mode.")}</strong>{" "}{t("No real money moves.")}
      </span>
    </p>
  );
}
