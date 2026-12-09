"use client";

import { useState } from "react";
import { MapPin, Minus, Plus, Store } from "lucide-react";
import { formatRwf } from "@/data/services";
import { products, shopsForArea } from "@/data/sample";
import { AREAS, type Area, type MaterialCategory } from "@/lib/types";
import { CheckoutPanel } from "@/components/checkout-panel";

const categories: MaterialCategory[] = ["Paint", "Plumbing", "Electrical", "Tiles"];

export function MaterialsShop() {
  const [area, setArea] = useState<Area | "">("");
  const [shopId, setShopId] = useState("");
  const [category, setCategory] = useState<MaterialCategory | "All">("All");
  const [cart, setCart] = useState<Record<string, number>>({});

  const availableShops = area ? shopsForArea(area) : [];
  const shop = availableShops.find((item) => item.id === shopId) ?? availableShops[0];
  const shopProducts = shop ? products.filter((product) => product.shopId === shop.id) : [];
  const shown =
    category === "All"
      ? shopProducts
      : shopProducts.filter((product) => product.category === category);

  function chooseArea(value: Area | "") {
    setArea(value);
    setShopId("");
    setCart({});
  }

  function chooseShop(id: string) {
    setShopId(id);
    setCart({});
  }

  function changeQuantity(id: string, amount: number) {
    setCart((current) => {
      const next = { ...current, [id]: (current[id] ?? 0) + amount };
      if (next[id] <= 0) delete next[id];
      return next;
    });
  }

  return (
    <div className="mt-10 grid items-start gap-10 lg:grid-cols-[1fr_340px]">
      {/* Left: area, shops, products */}
      <div>
        <label htmlFor="delivery-area" className="block text-sm font-medium">
          Where should we deliver?
        </label>
        <select
          id="delivery-area"
          value={area}
          onChange={(event) => chooseArea(event.target.value as Area | "")}
          className="mt-2 w-full max-w-xs rounded-xl border border-ink/15 bg-white/60 px-4 py-3 text-sm outline-none focus:border-ink"
        >
          <option value="">Choose your area</option>
          {AREAS.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>

        {area && availableShops.length === 0 && (
          <p className="mt-6 text-sm text-ink/60">
            No partner shop delivers to {area} yet. We are adding more shops soon.
          </p>
        )}

        {area && shop && (
          <>
            <p className="mt-10 text-sm font-medium">Shops that deliver to {area}</p>
            <div className="mt-3 flex flex-wrap gap-3">
              {availableShops.map((item) => {
                const selected = item.id === shop.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => chooseShop(item.id)}
                    className={`flex items-center gap-3 rounded-2xl px-5 py-3 text-left transition-colors ${
                      selected ? "bg-ink text-cream" : "bg-white/60 hover:bg-white"
                    }`}
                  >
                    <Store size={18} strokeWidth={1.5} />
                    <span>
                      <span className="block text-sm font-medium">{item.name}</span>
                      <span className={`block text-xs ${selected ? "text-cream/60" : "text-ink/50"}`}>
                        {item.location} · {item.deliveryTime} · {formatRwf(item.deliveryFee)} delivery
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-10 flex gap-2 overflow-x-auto pb-2">
              {(["All", ...categories] as const).map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setCategory(item)}
                  className={`shrink-0 rounded-full px-5 py-2 text-sm transition-colors ${
                    category === item
                      ? "bg-ink text-cream"
                      : "border border-ink/15 text-ink/70 hover:border-ink hover:text-ink"
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>

            {shown.length === 0 && (
              <p className="mt-8 text-sm text-ink/50">
                This shop has no {category.toLowerCase()} items yet.
              </p>
            )}

            <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {shown.map((product) => {
                const quantity = cart[product.id] ?? 0;

                return (
                  <div
                    key={product.id}
                    className={`flex flex-col justify-between rounded-2xl bg-white/60 p-6 ${
                      product.inStock ? "" : "opacity-50"
                    }`}
                  >
                    <div>
                      <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-taupe">
                        {product.category}
                      </p>
                      <h3 className="mt-3 text-xl">{product.name}</h3>
                      <p className="mt-1 text-sm text-ink/50">{product.unit}</p>
                    </div>

                    <div className="mt-6 flex items-center justify-between border-t border-ink/10 pt-4">
                      <p className="text-sm font-medium">{formatRwf(product.price)}</p>

                      {!product.inStock ? (
                        <span className="text-xs text-ink/60">Out of stock</span>
                      ) : quantity === 0 ? (
                        <button
                          type="button"
                          onClick={() => changeQuantity(product.id, 1)}
                          className="rounded-full bg-ink px-4 py-2 text-xs text-cream transition-colors hover:bg-ink/85"
                        >
                          Add
                        </button>
                      ) : (
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => changeQuantity(product.id, -1)}
                            aria-label={`Remove one ${product.name}`}
                            className="flex h-8 w-8 items-center justify-center rounded-full border border-ink/15 hover:border-ink"
                          >
                            <Minus size={14} strokeWidth={1.5} />
                          </button>
                          <span className="w-4 text-center text-sm">{quantity}</span>
                          <button
                            type="button"
                            onClick={() => changeQuantity(product.id, 1)}
                            aria-label={`Add one ${product.name}`}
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
          </>
        )}
      </div>

      {/* Right: order panel, or a hint before an area is chosen */}
      {area && shop ? (
        <CheckoutPanel shop={shop} area={area} cart={cart} />
      ) : (
        <aside className="h-fit rounded-2xl bg-white/60 p-6">
          <MapPin size={20} strokeWidth={1.5} />
          <h2 className="mt-4 text-2xl">Your order</h2>
          <p className="mt-2 text-sm text-ink/50">
            Choose your area to see shops and prices.
          </p>
        </aside>
      )}
    </div>
  );
}