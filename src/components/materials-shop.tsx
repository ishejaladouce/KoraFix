"use client";

import { useState } from "react";
import { PackageOpen, Plus, Store, Truck } from "lucide-react";
import { CategoryIcon } from "@/components/category-icon";
import { CheckoutPanel } from "@/components/checkout-panel";
import { Quantity } from "@/components/quantity";
import { buttonClass } from "@/components/ui/button";
import { chipClass, inputClass } from "@/components/ui/form";
import { EmptyState } from "@/components/ui/layout";
import { updateCart, useCart } from "@/lib/cart";
import { formatRwf } from "@/lib/format";
import type { CatalogShop } from "@/lib/queries/catalog";
import { AREAS } from "@/lib/types";
import { useT } from "@/i18n/client";

export function MaterialsShop({ shops, asksPhone }: { shops: CatalogShop[]; asksPhone: boolean }) {
  const t = useT();
  const cart = useCart();
  const [category, setCategory] = useState("All");

  const area = cart.area;
  const available = area ? shops.filter((shop) => shop.deliversTo.includes(area)) : shops;
  const shop = available.find((item) => item.id === cart.shopId) ?? available[0];
  const categories = ["All", ...new Set(shop?.products.map((product) => product.category))];
  const activeCategory = categories.includes(category) ? category : "All";
  const shown = shop?.products.filter(
    (product) => activeCategory === "All" || product.category === activeCategory,
  );

  const quantities = (shop && cart.items[shop.id]) || {};
  // Only items the shop still has, so old carts can't cause surprises
  const lines = (shop?.products ?? []).flatMap((product) =>
    product.inStock && quantities[product.id] ? [{ product, quantity: quantities[product.id] }] : [],
  );
  const count = lines.reduce((sum, line) => sum + line.quantity, 0);
  const subtotal = lines.reduce((sum, line) => sum + line.product.price * line.quantity, 0);

  function setQuantity(productId: string, quantity: number) {
    if (!shop) return;
    updateCart((current) => {
      const next = { ...current.items[shop.id] };
      if (quantity > 0) next[productId] = quantity;
      else delete next[productId];
      return { ...current, shopId: shop.id, items: { ...current.items, [shop.id]: next } };
    });
  }

  const setArea = (value: string) => updateCart((current) => ({ ...current, area: value }));

  return (
    <div className={`mt-10 grid items-start gap-10 lg:gap-12 ${shop ? "lg:grid-cols-[1fr_380px]" : ""}`}>
      <div className="min-w-0">
        {shops.length > 0 && (
          <div className="flex flex-col gap-4 rounded-3xl bg-soft p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <label htmlFor="delivery-area" className="flex items-center gap-3 font-medium">
              <Truck className="h-5 w-5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              {t("Where should we deliver?")}
            </label>
            <select
              id="delivery-area"
              value={area}
              onChange={(event) => setArea(event.target.value)}
              className={`${inputClass} sm:max-w-56`}
            >
              <option value="">{t("All areas")}</option>
              {AREAS.map((item) => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>
          </div>
        )}

        {!shop ? (
          <div className="mt-6">
            <EmptyState
              icon={Store}
              title={area ? t("No shop delivers to {} yet", area) : t("Partner shops coming soon")}
              action={
                area && (
                  <button type="button" onClick={() => setArea("")} className={buttonClass({ variant: "outline" })}>
                    {t("See all shops")}
                  </button>
                )
              }
            >
              {area
                ? t("We are adding more partner shops. Try another area for now.")
                : t("Our first partner shops are joining soon. Please come back in a few days.")}
            </EmptyState>
          </div>
        ) : (
          <>
            <h2 className="mt-10 text-2xl">{t("Choose a shop")}</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {available.map((item) => {
                const active = item.id === shop.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setCategory("All");
                      updateCart((current) => ({ ...current, shopId: item.id }));
                    }}
                    className={`flex items-center gap-4 rounded-3xl border p-5 text-left transition ${
                      active ? "border-fg bg-fg text-bg" : "border-fg/10 bg-surface hover:border-fg/40"
                    }`}
                  >
                    <span
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${
                        active ? "bg-bg/10" : "bg-soft"
                      }`}
                    >
                      <Store className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
                    </span>
                    <span className="min-w-0">
                      <span className="block font-medium">{item.name}</span>
                      <span className={`mt-0.5 block text-sm ${active ? "text-bg/75" : "text-fg/65"}`}>
                        {item.location} · {t.say(item.deliveryTime)}
                      </span>
                      <span className={`block text-sm ${active ? "text-bg/75" : "text-fg/65"}`}>
                        {t("{} delivery", formatRwf(item.deliveryFee))}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>

            <div
              className="-mx-5 mt-8 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0"
              role="group"
              aria-label={t("Filter by category")}
            >
              {categories.map((item) => (
                <button
                  key={item}
                  type="button"
                  aria-pressed={activeCategory === item}
                  onClick={() => setCategory(item)}
                  className={chipClass(activeCategory === item)}
                >
                  {t.say(item)}
                </button>
              ))}
            </div>

            {shown?.length ? (
              <ul className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {shown.map((product) => {
                  const quantity = product.inStock ? (quantities[product.id] ?? 0) : 0;
                  return (
                    <li
                      key={product.id}
                      className={`flex flex-col rounded-3xl border bg-surface p-5 transition ${
                        quantity > 0 ? "border-fg" : "border-fg/10"
                      }`}
                    >
                      <div
                        className={`flex h-24 items-center justify-center rounded-2xl bg-faint ${
                          product.inStock ? "text-fg" : "text-fg/30"
                        }`}
                      >
                        <CategoryIcon category={product.category} className="h-8 w-8" />
                      </div>
                      <h3 className="mt-4 text-lg leading-snug">{product.name}</h3>
                      <p className="mt-1 text-sm text-fg/65">{product.unit}</p>
                      <p className="mt-3 font-medium">{formatRwf(product.price)}</p>
                      <div className="mt-auto pt-4">
                        {!product.inStock ? (
                          <p className="flex min-h-10 items-center justify-center rounded-full bg-fg/5 text-sm text-fg/65">
                            {t("Out of stock")}
                          </p>
                        ) : quantity > 0 ? (
                          <Quantity
                            name={product.name}
                            value={quantity}
                            onChange={(value) => setQuantity(product.id, value)}
                            wide
                          />
                        ) : (
                          <button
                            type="button"
                            aria-label={t("Add {}", product.name)}
                            onClick={() => setQuantity(product.id, 1)}
                            className={buttonClass({ size: "sm", variant: "outline" }, "w-full")}
                          >
                            <Plus className="h-4 w-4" aria-hidden="true" />
                            {t("Add")}
                          </button>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <div className="mt-5">
                <EmptyState icon={PackageOpen} title={t("Nothing here yet")}>
                  {t("This shop is still adding its products. Please come back soon.")}
                </EmptyState>
              </div>
            )}
          </>
        )}
      </div>

      {shop && (
        <CheckoutPanel
          key={shop.id}
          shop={shop}
          asksPhone={asksPhone}
          area={area && shop.deliversTo.includes(area) ? area : ""}
          lines={lines}
          subtotal={subtotal}
          onArea={setArea}
          onQuantity={setQuantity}
          onOrdered={() =>
            updateCart((current) => ({ ...current, items: { ...current.items, [shop.id]: {} } }))
          }
        />
      )}

      {/* Always-visible summary on phones */}
      {shop && count > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-40 animate-rise border-t border-fg/10 bg-surface/95 p-3 backdrop-blur lg:hidden">
          <a href="#checkout" className={buttonClass({}, "w-full justify-between whitespace-nowrap")}>
            <span>{t("Review order · {}", t.count(count, "{} item", "{} items"))}</span>
            <span>{formatRwf(subtotal + shop.deliveryFee)}</span>
          </a>
        </div>
      )}
    </div>
  );
}
