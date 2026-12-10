import type { Metadata } from "next";
import { AdminDashboard } from "@/components/admin-dashboard";
import { fundis, jobs, orders, payments, shops } from "@/data/sample";

export const metadata: Metadata = {
  title: "Admin — KoFi",
  robots: { index: false }, // keep this page out of Google
};

// TODO (backend): only logged-in KoFi staff may open this page
export default function AdminPage() {
  return (
    <main className="mx-auto max-w-6xl px-5 py-14 sm:px-8 md:py-20">
      <p className="text-xs font-medium uppercase tracking-[0.2em] text-taupe">KoFi admin</p>
      <h1 className="mt-4 text-5xl leading-[1.05]">Dashboard</h1>
      <p className="mt-4 text-ink/60">Everything happening on KoFi, in one place.</p>

      <AdminDashboard fundis={fundis} shops={shops} jobs={jobs} orders={orders} payments={payments} />
    </main>
  );
}