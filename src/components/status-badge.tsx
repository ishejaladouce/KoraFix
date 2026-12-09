import type { JobStatus, OrderStatus } from "@/lib/types";

const labels: Record<JobStatus | OrderStatus, string> = {
  requested: "Finding a fundi",
  quoted: "Offers ready",
  assigned: "Fundi confirmed",
  in_progress: "In progress",
  completed: "Completed",
  cancelled: "Cancelled",
  placed: "Order placed",
  confirmed: "Shop confirmed",
  out_for_delivery: "Out for delivery",
  delivered: "Delivered",
  rejected: "Rejected",
};

const finished = ["completed", "delivered"];
const problems = ["cancelled", "rejected"];

export function StatusBadge({ status }: { status: JobStatus | OrderStatus }) {
  const style = finished.includes(status)
    ? "bg-ink text-cream"
    : problems.includes(status)
      ? "border border-red-700/30 text-red-700"
      : "bg-taupe/20 text-ink";

  return (
    <span className={`inline-block shrink-0 rounded-full px-3 py-1 text-[11px] font-medium ${style}`}>
      {labels[status]}
    </span>
  );
}