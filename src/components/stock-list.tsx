"use client";

import { useState } from "react";
import { formatRwf } from "@/data/services";
import type { Product } from "@/lib/types";

export function StockList({ products }: { products: Product[] }) {
  const [stock, setStock] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(products.map((product) => [product.id, product.inStock])),
  );

  return (
    <div className="mt-6 divide-y divide-ink/10 rounded-2xl bg-white/60">
      {products.map((product) => {
        const inStock = stock[product.id];
        return (
          <div key={product.id} className="flex items-center justify-between gap-4 px-6 py-4">
            <div>
              <p className="text-sm font-medium">{product.name}</p>
              <p className="text-xs text-ink/50">
                {product.unit} · {formatRwf(product.price)}
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={inStock}
              onClick={() => setStock({ ...stock, [product.id]: !inStock })} // TODO (backend): save stock
              className={`shrink-0 rounded-full px-4 py-2 text-xs transition-colors ${
                inStock ? "bg-ink text-cream" : "border border-ink/15 text-ink/60 hover:border-ink"
              }`}
            >
              {inStock ? "In stock" : "Out of stock"}
            </button>
          </div>
        );
      })}
    </div>
  );
}