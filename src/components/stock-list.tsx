"use client";

import { useState } from "react";
import { PackageOpen, Pencil, Plus } from "lucide-react";
import { CategoryIcon } from "@/components/category-icon";
import { toast } from "@/components/toast";
import { Button } from "@/components/ui/button";
import { ConfirmButton } from "@/components/ui/confirm";
import { Field, FormError, inputClass } from "@/components/ui/form";
import { EmptyState, SectionTitle, cardClass } from "@/components/ui/layout";
import { PriceInput, digitsOf } from "@/components/ui/price-input";
import { Switch } from "@/components/ui/switch";
import { useAction } from "@/components/use-action";
import { deleteProduct, saveProduct, setStock } from "@/lib/actions/shop";
import { formatRwf } from "@/lib/format";
import type { ShopProduct } from "@/lib/queries/shop";
import { PRODUCT_CATEGORIES } from "@/lib/validation";
import { useT } from "@/i18n/client";

/** The shop's own products: add, edit, delete, in stock or not */
export function ProductManager({ products }: { products: ShopProduct[] }) {
  const t = useT();
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);

  function add() {
    setEditing(null);
    setAdding(true);
  }

  return (
    <>
      <SectionTitle
        title={t("My products")}
        note={t("Customers can only order what is in stock.")}
        action={
          !adding && products.length > 0 ? (
            <Button onClick={add}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              {t("Add a product")}
            </Button>
          ) : null
        }
      />
      <div className="mt-6 grid gap-5">
        {adding && <ProductForm onClose={() => setAdding(false)} />}
        {products.length > 0 ? (
          <ul className={`${cardClass} divide-y divide-fg/10`}>
            {products.map((product) =>
              editing === product.id ? (
                <li key={product.id} className="p-3 sm:p-4">
                  <ProductForm product={product} onClose={() => setEditing(null)} />
                </li>
              ) : (
                <ProductRow
                  key={product.id}
                  product={product}
                  onEdit={() => {
                    setAdding(false);
                    setEditing(product.id);
                  }}
                />
              ),
            )}
          </ul>
        ) : (
          !adding && (
            <EmptyState
              icon={PackageOpen}
              title={t("Your shelves are ready")}
              action={
                <Button onClick={add}>
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  {t("Add my first product")}
                </Button>
              }
            >
              {t("Add what you sell, and homes across Kigali can order it right away.")}
            </EmptyState>
          )
        )}
      </div>
    </>
  );
}

function ProductRow({ product, onEdit }: { product: ShopProduct; onEdit: () => void }) {
  const t = useT();
  const { pending, error, run } = useAction();

  return (
    <li className="grid gap-3 p-5 sm:px-7">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <div className="flex min-w-0 items-center gap-4">
          <span
            className={`hidden h-11 w-11 shrink-0 items-center justify-center rounded-full border border-fg/20 sm:flex ${
              product.inStock ? "" : "text-fg/45"
            }`}
          >
            <CategoryIcon category={product.category} />
          </span>
          <div className="min-w-0">
            <p className="font-medium wrap-break-word">{product.name}</p>
            <p className="text-sm text-fg/65">
              {t.say(product.category)} · {product.unit} · {formatRwf(product.price)}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <Switch
            on={product.inStock}
            label={t("{} in stock", product.name)}
            text={product.inStock ? t("In stock") : t("Out of stock")}
            disabled={pending}
            onToggle={() => run(() => setStock(product.id, !product.inStock))}
          />
          <Button variant="outline" size="sm" aria-label={t("Edit {}", product.name)} onClick={onEdit}>
            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
            {t("Edit")}
          </Button>
          <ConfirmButton
            label={t("Delete")}
            question={t("Delete this product?")}
            confirmLabel={t("Yes, delete")}
            pending={pending}
            onConfirm={() =>
              run(
                () => deleteProduct(product.id),
                () => toast(t("{} is deleted", product.name)),
              )
            }
          />
        </div>
      </div>
      <FormError>{error}</FormError>
    </li>
  );
}

/** One form for both: a new product, or changing one */
function ProductForm({ product, onClose }: { product?: ShopProduct; onClose: () => void }) {
  const t = useT();
  const [form, setForm] = useState({
    name: product?.name ?? "",
    category: product?.category ?? "",
    unit: product?.unit ?? "",
    price: product ? product.price.toLocaleString("en-US") : "",
    inStock: product?.inStock ?? true,
  });
  const { pending, error, run } = useAction();
  const set = (change: Partial<typeof form>) => setForm({ ...form, ...change });

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        run(
          () => saveProduct({ ...form, id: product?.id, price: digitsOf(form.price) }),
          () => {
            toast(product ? t("{} is saved", form.name.trim()) : t("{} is now in your shop", form.name.trim()));
            onClose();
          },
        );
      }}
      className="grid w-full animate-pop gap-5 rounded-3xl border border-fg/25 bg-surface p-5 sm:grid-cols-2 sm:p-7"
    >
      <h3 className="text-2xl sm:col-span-2">{product ? t("Edit product") : t("Add a product")}</h3>
      <Field id="product-name" label={t("Product name")}>
        <input
          id="product-name"
          maxLength={80}
          placeholder={t("Cement")}
          autoFocus
          value={form.name}
          onChange={(event) => set({ name: event.target.value })}
          className={inputClass}
        />
      </Field>
      <Field id="product-category" label={t("Category")}>
        <select
          id="product-category"
          value={form.category}
          onChange={(event) => set({ category: event.target.value })}
          className={inputClass}
        >
          <option value="">{t("Choose one")}</option>
          {PRODUCT_CATEGORIES.map((item) => (
            <option key={item} value={item}>{t.say(item)}</option>
          ))}
        </select>
      </Field>
      <Field id="product-unit" label={t("Size or unit")}>
        <input
          id="product-unit"
          maxLength={40}
          placeholder={t("50 kg bag")}
          value={form.unit}
          onChange={(event) => set({ unit: event.target.value })}
          className={inputClass}
        />
      </Field>
      <Field id="product-price" label={t("Price (RWF)")}>
        <PriceInput id="product-price" placeholder="13,000" value={form.price} onChange={(price) => set({ price })} />
      </Field>
      <div className="sm:col-span-2">
        <Switch
          on={form.inStock}
          label={t("In stock")}
          text={form.inStock ? t("In stock") : t("Out of stock")}
          onToggle={() => set({ inStock: !form.inStock })}
        />
      </div>
      <div className="grid gap-4 sm:col-span-2">
        <FormError>{error}</FormError>
        <div className="flex gap-2">
          <Button type="submit" pending={pending}>
            {t("Save product")}
          </Button>
          <Button variant="ghost" disabled={pending} onClick={onClose}>
            {t("Cancel")}
          </Button>
        </div>
      </div>
    </form>
  );
}
