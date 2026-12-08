import type { Metadata } from "next";
import { JoinForm } from "@/components/join-form";

export const metadata: Metadata = {
  title: "Join as a fundi — KoFi",
  description: "Get steady jobs in Kigali, fair pay and a chance to grow your skills.",
};

const reasons = [
  { title: "Jobs by SMS", text: "No app needed. We send jobs to your phone." },
  { title: "Fair pay", text: "Clear prices. Materials are paid by the customer." },
  { title: "Grow", text: "Earn badges and certificates as you work." },
];

export default function JoinPage() {
  return (
    <main className="mx-auto grid max-w-6xl gap-12 px-5 py-14 sm:px-8 md:grid-cols-2 md:py-20">
      <div>
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-taupe">
          For fundis
        </p>
        <h1 className="mt-4 text-5xl leading-[1.05]">Work with KoFi</h1>
        <p className="mt-4 max-w-md text-ink/60">
          Steady jobs from customers who trust you.
        </p>

        <div className="mt-10 max-w-md space-y-6">
          {reasons.map((reason) => (
            <div key={reason.title} className="border-t border-ink/10 pt-5">
              <h2 className="text-2xl">{reason.title}</h2>
              <p className="mt-1 text-sm text-ink/60">{reason.text}</p>
            </div>
          ))}
        </div>
      </div>

      <JoinForm />
    </main>
  );
}