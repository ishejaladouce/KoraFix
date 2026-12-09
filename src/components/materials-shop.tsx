"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, Minus, Plus, ShoppingBag } from "lucide-react";
import { formatRwf } from "@/data/services";
import {
  materialCategories,
  materials,
  type MaterialCategory,
} from "@/data/materials";

export function MaterialsShop() {
  const [active, setActive] = useState<MaterialCategory | "All">("All");
  const [cart, setCart] = useState<Record<string, number>>({});
  const [ordered, setOrdered] = useState(false);

  const shown =
    active === "All"
      ? materials
      : materials.filter((material) => material.category === active);

  const cartItems = materials.filter((material) => cart[material.id]);
  const total = cartItems.reduce(
    (sum, material) => sum + material.price * cart[material.id],
    0,
  );

  function changeQuantity(id: string, amount: number) {
    setCart((current) => {
      const next = { ...current, [id]: (current[id] ?? 0) + amount };
      if (next[id] <= 0) delete next[id];
      return next;
    });
  }

  if (ordered) {
    return (
      <div className="mt-10 max-w-xl rounded-2xl bg-white/60 p-6 sm:p-8">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-ink text-cream">
          <Check size={18} strokeWidth={1.5} />
        </span>
        <h2 className="mt-6 text-3xl">Order placed</h2>
        <p className="mt-2 text-sm text-ink/60">
          The shop will deliver your materials to your site. We will send you
          an SMS with the delivery time.
        </p>
        <p className="mt-6 text-sm font-medium">Total: {formatRwf(total)}</p>
        <Link
          href="/"
          className="mt-8 inline-block rounded-full border border-ink/20 px-6 py-3 text-sm transition-colors hover:border-ink"
        >
          Back to home
        </Link>
      </div>
    );
  }

  return (
    <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_320px]">
      <div>
        {/* Filter buttons */}
        <div className="flex gap-2 overflow-x-auto pb-2">
          {(["All", ...materialCategories] as const).map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => setActive(category)}
              className={`shrink-0 rounded-full px-5 py-2 text-sm transition-colors ${
                active === category
                  ? "bg-ink text-cream"
                  : "border border-ink/15 text-ink/70 hover:border-ink hover:text-ink"
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        {/* Products */}
        <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {shown.map((material) => {
            const quantity = cart[material.id] ?? 0;

            return (
              <div
                key={material.id}
                className="flex flex-col justify-between rounded-2xl bg-white/60 p-6"
              >
                <div>
                  <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-taupe">
                    {material.category}
                  </p>
                  <h3 className="mt-3 text-xl">{material.name}</h3>
                  <p className="mt-1 text-sm text-ink/50">{material.unit}</p>
                  <p className="text-xs text-ink/40">{material.shop}</p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-ink/10 pt-4">
                  <p className="text-sm font-medium">{formatRwf(material.price)}</p>

                  {quantity === 0 ? (
                    <button
                      type="button"
                      onClick={() => changeQuantity(material.id, 1)}
                      className="rounded-full bg-ink px-4 py-2 text-xs text-cream transition-colors hover:bg-ink/85"
                    >
                      Add
                    </button>
                  ) : (
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => changeQuantity(material.id, -1)}
                        aria-label={`Remove one ${material.name}`}
                        className="flex h-8 w-8 items-center justify-center rounded-full border border-ink/15 hover:border-ink"
                      >
                        <Minus size={14} strokeWidth={1.5} />
                      </button>
                      <span className="w-4 text-center text-sm">{quantity}</span>
                      <button
                        type="button"
                        onClick={() => changeQuantity(material.id, 1)}
                        aria-label={`Add one ${material.name}`}
                        className="flex h-8 w-8 items-center justify-center rounded-full bg-ink text-cream hover:bg-ink/85"
                      >
                        <Plus size={14} strokeWidth={1.5} />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Your order */}
      <aside className="h-fit rounded-2xl bg-white/60 p-6 lg:sticky lg:top-20">
        <div className="flex items-center gap-2">
          <ShoppingBag size={18} strokeWidth={1.5} />
          <h2 className="text-2xl">Your order</h2>
        </div>

        {cartItems.length === 0 ? (
          <p className="mt-4 text-sm text-ink/50">Nothing added yet.</p>
        ) : (
          <ul className="mt-6 space-y-3 text-sm">
            {cartItems.map((material) => (
              <li key={material.id} className="flex justify-between gap-4">
                <span className="text-ink/70">
                  {material.name} × {cart[material.id]}
                </span>
                <span className="shrink-0">
                  {formatRwf(material.price * cart[material.id])}
                </span>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-6 flex justify-between border-t border-ink/10 pt-4 text-sm font-medium">
          <span>Total</span>
          <span>{formatRwf(total)}</span>
        </div>

        <button
          type="button"
          disabled={cartItems.length === 0}
          onClick={() => setOrdered(true)}
          className="mt-6 w-full rounded-full bg-ink py-3 text-sm text-cream transition-colors hover:bg-ink/85 disabled:cursor-not-allowed disabled:opacity-30"
        >
          Order materials
        </button>
        <p className="mt-3 text-center text-xs text-ink/50">
          Delivered to your site. The fundi never handles the money.
        </p>
      </aside>
    </div>
  );
}