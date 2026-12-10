"use client";

import { useState } from "react";
import { Check, MapPin } from "lucide-react";
import { formatRwf } from "@/data/services";
import { getProduct } from "@/data/sample";
import type { MaterialOrder, OrderStatus } from "@/lib/types";
import { StatusBadge } from "@/components/status-badge";

export function ShopOrderCard({ order }: { order: MaterialOrder }) {
  const [status, setStatus] = useState<OrderStatus>(order.status);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");

  const items = order.items.flatMap((item) => {
    const product = getProduct(item.productId);
    return product ? [{ product, quantity: item.quantity }] : [];
  });
  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  function confirmDelivery(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // TODO (backend): the server checks the code, never the browser
    if (code !== order.deliveryCode) {
      setError("Wrong code. The driver must get it from the customer.");
      return;
    }
    setError("");
    setStatus("delivered");
  }

  return (
    <div className="rounded-2xl bg-white/60 p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-2xl">Order {order.id.toUpperCase()}</h3>
          <p className="mt-1 text-sm text-ink/60">
            {order.customerName} · {order.deliveryDate} · {order.deliverySlot}
          </p>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-ink/60">
            <MapPin size={14} strokeWidth={1.5} />
            {order.area}
            {order.address ? `, ${order.address}` : ""}
          </p>
        </div>
        <StatusBadge status={status} />
      </div>

      <ul className="mt-5 space-y-1 text-sm">
        {items.map(({ product, quantity }) => (
          <li key={product.id} className="flex justify-between gap-4">
            <span className="text-ink/70">
              {product.name} × {quantity}
            </span>
            <span>{formatRwf(product.price * quantity)}</span>
          </li>
        ))}
      </ul>
      <p className="mt-3 flex justify-between border-t border-ink/10 pt-3 text-sm font-medium">
        <span>Items total</span>
        <span>{formatRwf(subtotal)}</span>
      </p>

      {/* TODO (backend): save every status change */}
      {status === "placed" && (
        <div className="mt-6">
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => setStatus("confirmed")}
              className="rounded-full bg-ink px-6 py-3 text-sm text-cream transition-colors hover:bg-ink/85"
            >
              Confirm order
            </button>
            <button
              type="button"
              onClick={() => setStatus("rejected")}
              className="rounded-full border border-ink/15 px-6 py-3 text-sm transition-colors hover:border-ink"
            >
              Reject
            </button>
          </div>
          <p className="mt-3 text-xs text-ink/50">Confirm only if you have everything in stock.</p>
        </div>
      )}

      {status === "confirmed" && (
        <div className="mt-6">
          <button
            type="button"
            onClick={() => setStatus("out_for_delivery")}
            className="rounded-full bg-ink px-6 py-3 text-sm text-cream transition-colors hover:bg-ink/85"
          >
            Mark as sent
          </button>
          <p className="mt-3 text-xs text-ink/50">Press this when your driver leaves with the order.</p>
        </div>
      )}

      {status === "out_for_delivery" && (
        <form onSubmit={confirmDelivery} noValidate className="mt-6 border-t border-ink/10 pt-6">
          <label htmlFor={`delivery-${order.id}`} className="text-sm font-medium">
            Delivery code from the customer
          </label>
          <div className="mt-2 flex gap-2">
            <input
              id={`delivery-${order.id}`}
              type="text"
              inputMode="numeric"
              maxLength={4}
              placeholder="0000"
              value={code}
              onChange={(event) => setCode(event.target.value.replace(/\D/g, ""))}
              className="w-32 rounded-xl border border-ink/15 bg-white/60 px-4 py-3 text-center tracking-[0.4em] outline-none placeholder:text-ink/20 focus:border-ink"
            />
            <button
              type="submit"
              className="rounded-full bg-ink px-6 py-3 text-sm text-cream transition-colors hover:bg-ink/85"
            >
              Confirm
            </button>
          </div>
          {error && <p className="mt-2 text-sm text-red-700">{error}</p>}
        </form>
      )}

      {status === "delivered" && (
        <p className="mt-6 flex items-center gap-2 text-sm">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-ink text-cream">
            <Check size={12} strokeWidth={1.5} />
          </span>
          Delivered. Payment released to your MoMo.
        </p>
      )}

      {status === "rejected" && (
        <p className="mt-6 text-sm text-red-700">Rejected. The customer will get a refund.</p>
      )}
    </div>
  );
}