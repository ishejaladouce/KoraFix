"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { CategoryIcon } from "@/components/category-icon";
import { toast } from "@/components/toast";
import { Button } from "@/components/ui/button";
import { Field, FormError, inputClass } from "@/components/ui/form";
import { cardClass } from "@/components/ui/layout";
import { useAction } from "@/components/use-action";
import { addProduct, setPrice, setStock } from "@/lib/actions/shop";
import { formatRwf } from "@/lib/format";
import type { ShopProduct } from "@/lib/queries/shop";
import { PRODUCT_CATEGORIES } from "@/lib/validation";

const digits = (value: string) => Number(value.replace(/\D/g, ""));
const withCommas = (value: string) => (digits(value) ? digits(value).toLocaleString("en-US") : "");

export function StockList({ products }: { products: ShopProduct[] }) {
  if (products.length === 0) {
    return (
      <p className="rounded-3xl bg-cream p-6 text-ink/75">
        You have no products yet. Add your first one above and customers can order it right away.
      </p>
    );
  }
  return (
    <ul className={`${cardClass} divide-y divide-ink/10`}>
      {products.map((product) => (
        <ProductRow key={product.id} product={product} />
      ))}
    </ul>
  );
}

function ProductRow({ product }: { product: ShopProduct }) {
  const [editing, setEditing] = useState(false);
  const [price, setPriceText] = useState("");
  const { pending, error, run } = useAction();

  return (
    <li className="grid gap-3 p-5 sm:px-7">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <div className="flex min-w-0 items-center gap-4">
          <span className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-beige sm:flex">
            <CategoryIcon category={product.category} />
          </span>
          <div>
            <p className="font-medium">{product.name}</p>
            <p className="text-sm text-ink/65">
              {product.unit} · {formatRwf(product.price)}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          {!editing && (
            <button
              type="button"
              aria-label={`Change the price of ${product.name}`}
              onClick={() => {
                setPriceText(product.price.toLocaleString("en-US"));
                setEditing(true);
              }}
              className="min-h-10 text-sm font-medium underline decoration-ink/30 underline-offset-4 hover:decoration-ink"
            >
              Change price
            </button>
          )}
          <button
            type="button"
            role="switch"
            aria-checked={product.inStock}
            aria-label={`${product.name} in stock`}
            disabled={pending}
            onClick={() => run(() => setStock(product.id, !product.inStock))}
            className="flex min-h-10 items-center gap-3 text-sm disabled:opacity-60"
          >
            <span
              className={`relative h-7 w-12 rounded-full transition-colors ${
                product.inStock ? "bg-ink" : "bg-ink/20"
              }`}
            >
              <span
                className={`absolute top-1 left-1 h-5 w-5 rounded-full bg-white transition-transform ${
                  product.inStock ? "translate-x-5" : ""
                }`}
              />
            </span>
            <span className="w-24 text-left whitespace-nowrap">{product.inStock ? "In stock" : "Out of stock"}</span>
          </button>
        </div>
      </div>
      {editing && (
        <form
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            run(
              () => setPrice(product.id, digits(price)),
              () => {
                setEditing(false);
                toast("Price saved");
              },
            );
          }}
          className="flex animate-pop flex-wrap items-end gap-2"
        >
          <Field id={`price-${product.id}`} label="New price (RWF)">
            <input
              id={`price-${product.id}`}
              inputMode="numeric"
              autoFocus
              value={price}
              onChange={(event) => setPriceText(withCommas(event.target.value))}
              className={inputClass}
            />
          </Field>
          <Button type="submit" pending={pending}>
            Save
          </Button>
          <Button variant="ghost" disabled={pending} onClick={() => setEditing(false)}>
            Cancel
          </Button>
        </form>
      )}
      <FormError>{error}</FormError>
    </li>
  );
}

const EMPTY = { name: "", category: "", unit: "", price: "" };

export function AddProduct() {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const { pending, error, setError, run } = useAction();
  const set = (change: Partial<typeof EMPTY>) => setForm({ ...form, ...change });

  if (!open) {
    return (
      <Button variant="outline" onClick={() => setOpen(true)}>
        <Plus className="h-4 w-4" aria-hidden="true" />
        Add a product
      </Button>
    );
  }

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        run(
          () => addProduct({ ...form, price: digits(form.price) }),
          () => {
            toast(`${form.name.trim()} is now in your shop`);
            setForm(EMPTY);
            setOpen(false);
          },
        );
      }}
      className={`${cardClass} grid w-full animate-pop gap-5 p-5 sm:grid-cols-2 sm:p-7`}
    >
      <h3 className="text-xl sm:col-span-2">Add a product</h3>
      <Field id="product-name" label="Product name">
        <input
          id="product-name"
          maxLength={80}
          placeholder="Cement"
          value={form.name}
          onChange={(event) => set({ name: event.target.value })}
          className={inputClass}
        />
      </Field>
      <Field id="product-category" label="Category">
        <select
          id="product-category"
          value={form.category}
          onChange={(event) => set({ category: event.target.value })}
          className={inputClass}
        >
          <option value="">Choose one</option>
          {PRODUCT_CATEGORIES.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
      </Field>
      <Field id="product-unit" label="Size or unit">
        <input
          id="product-unit"
          maxLength={40}
          placeholder="50 kg bag"
          value={form.unit}
          onChange={(event) => set({ unit: event.target.value })}
          className={inputClass}
        />
      </Field>
      <Field id="product-price" label="Price (RWF)">
        <input
          id="product-price"
          inputMode="numeric"
          placeholder="13,000"
          value={form.price}
          onChange={(event) => set({ price: withCommas(event.target.value) })}
          className={inputClass}
        />
      </Field>
      <div className="grid gap-4 sm:col-span-2">
        <FormError>{error}</FormError>
        <div className="flex gap-2">
          <Button type="submit" pending={pending}>
            Save product
          </Button>
          <Button
            variant="ghost"
            disabled={pending}
            onClick={() => {
              setOpen(false);
              setError(null);
            }}
          >
            Cancel
          </Button>
        </div>
      </div>
    </form>
  );
}
