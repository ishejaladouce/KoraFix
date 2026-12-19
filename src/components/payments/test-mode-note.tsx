import { FlaskConical } from "lucide-react";
import { paymentMode } from "@/lib/payments";

/** Says clearly that payments are only practice. Shows nothing in the other modes. */
export function TestModeNote({ className = "" }: { className?: string }) {
  if (paymentMode() !== "test") return null;
  return (
    <p
      className={`flex w-fit items-center gap-2.5 rounded-full border border-dashed border-fg/35 px-4 py-2 text-sm text-fg/80 ${className}`}
    >
      <FlaskConical className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span>
        <strong className="font-medium text-fg">Payment test mode.</strong> No real money moves.
      </span>
    </p>
  );
}
