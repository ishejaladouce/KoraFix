import type { Metadata } from "next";
import { MaterialsShop } from "@/components/materials-shop";

export const metadata: Metadata = {
  title: "Materials — KoFi",
  description: "Buy quality materials from trusted shops, delivered to your site.",
};

export default function MaterialsPage() {
  return (
    <main className="mx-auto max-w-7xl px-5 py-14 sm:px-8 md:py-20">
      <MaterialsShop />
    </main>
  );
}