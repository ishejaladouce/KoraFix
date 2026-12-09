import type { Metadata } from "next";
import { MaterialsShop } from "@/components/materials-shop";

export const metadata: Metadata = {
  title: "Materials — KoFi",
  description: "Buy quality materials from trusted shops, delivered to your site.",
};

export default function MaterialsPage() {
  return (
    <main className="mx-auto max-w-7xl px-5 py-14 sm:px-8 md:py-20">
      <p className="text-xs font-medium uppercase tracking-[0.2em] text-taupe">
        Materials
      </p>
      <h1 className="mt-4 text-5xl leading-[1.05]">Quality materials, no stress</h1>
      <p className="mt-4 max-w-md text-ink/60">
        Buy from trusted shops. We deliver to your site.
      </p>

      <MaterialsShop />
    </main>
  );
}