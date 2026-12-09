"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, ShoppingBag, Smartphone } from "lucide-react";
import { formatRwf } from "@/data/services";
import { getProduct } from "@/data/sample";
import type { Area, PayMethod, Shop } from "@/lib/types";

const slots = ["Morning", "Afternoon", "Evening"] as const;
const payMethods: PayMethod[] = ["MoMo", "Airtel Money"];

// MTN MoMo numbers start with 78 or 79, Airtel Money with 72 or 73
const NETWORK_PATTERN: Record<PayMethod, RegExp> = {
  MoMo: /^7[89]\d{7}$/,
  "Airtel Money": /^7[23]\d{7}$/,
};

const inputClass =
  "mt-2 w-full rounded-xl border border-ink/15 bg-white/60 px-4 py-3 text-sm outline-none placeholder:text-ink/30 focus:border-ink";

const chipClass = (selected: boolean) =>
  `rounded-full px-4 py-2 text-xs transition-colors ${
    selected ? "bg-ink text-cream" : "border border-ink/15 text-ink/70 hover:border-ink"
  }`;

function todayString() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

function cleanPhone(value: string) {
  return value.replace(/\D/g, "").replace(/^(250|0)/, "");
}

function formatPhone(number: string) {
  return `+250 ${number.slice(0, 2)} ${number.slice(2, 5)} ${number.slice(5)}`;
}

type Props = {
  shop: Shop;
  area: Area;
  cart: Record<string, number>;
};

export function CheckoutPanel({ shop, area, cart }: Props) {
  const [date, setDate] = useState("");
  const [slot, setSlot] = useState("");
  const [address, setAddress] = useState("");
  const [method, setMethod] = useState<PayMethod>("MoMo");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");
  const [stage, setStage] = useState<"cart" | "paying" | "done">("cart");
  const [code, setCode] = useState("");

  const items = Object.entries(cart).flatMap(([id, quantity]) => {
    const product = getProduct(id);
    return product ? [{ product, quantity }] : [];
  });
  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const total = subtotal + shop.deliveryFee;
  const number = cleanPhone(phone);

  function handlePay() {
    if (items.length === 0) {
      setError("Add at least one item.");
      return;
    }
    if (!date || date < todayString()) {
      setError("Choose a delivery date from today onwards.");
      return;
    }
    if (!slot) {
      setError("Choose a delivery time.");
      return;
    }
    if (!NETWORK_PATTERN[method].test(number)) {
      setError(
        method === "MoMo"
          ? "Enter an MTN number starting with 78 or 79."
          : "Enter an Airtel number starting with 72 or 73.",
      );
      return;
    }
    setError("");
    // TODO (backend): create the order and send a payment request to this number
    setStage("paying");
  }

  function confirmPaid() {
    // TODO (backend): the payment provider confirms this, not the customer
    setCode(String(Math.floor(1000 + Math.random() * 9000)));
    setStage("done");
  }

  if (stage === "paying") {
    return (
      <aside className="h-fit rounded-2xl bg-white/60 p-6 lg:sticky lg:top-20">
        <Smartphone size={22} strokeWidth={1.5} />
        <h2 className="mt-4 text-2xl">Check your phone</h2>
        <p className="mt-2 text-sm text-ink/60">
          We sent a payment request of {formatRwf(total)} to {formatPhone(number)}.
          Enter your {method} PIN on your phone to approve it.
        </p>
        <button
          type="button"
          onClick={confirmPaid}
          className="mt-6 w-full rounded-full bg-ink py-3 text-sm text-cream transition-colors hover:bg-ink/85"
        >
          I have approved
        </button>
        <button
          type="button"
          onClick={() => setStage("cart")}
          className="mt-3 w-full rounded-full border border-ink/15 py-3 text-sm transition-colors hover:border-ink"
        >
          Cancel
        </button>
      </aside>
    );
  }

  if (stage === "done") {
    return (
      <aside className="h-fit rounded-2xl bg-white/60 p-6 lg:sticky lg:top-20">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-ink text-cream">
          <Check size={18} strokeWidth={1.5} />
        </span>
        <h2 className="mt-4 text-2xl">Order placed</h2>
        <p className="mt-2 text-sm text-ink/60">
          {shop.name} will deliver on {date} ({slot.toLowerCase()}) to {area}.
        </p>

        <div className="mt-6 rounded-xl border border-ink/10 p-4 text-center">
          <p className="text-xs text-ink/50">Your delivery code</p>
          <p className="mt-1 font-serif text-4xl tracking-[0.3em]">{code}</p>
          <p className="mt-2 text-xs text-ink/50">
            Give it to the driver only when everything has arrived.
          </p>
        </div>

        {/* Sample tracking page until the backend is ready */}
        <Link
          href="/orders/o1"
          className="mt-6 block w-full rounded-full bg-ink py-3 text-center text-sm text-cream transition-colors hover:bg-ink/85"
        >
          Track order
        </Link>
      </aside>
    );
  }

  return (
    <aside className="h-fit rounded-2xl bg-white/60 p-6 lg:sticky lg:top-20">
      <div className="flex items-center gap-2">
        <ShoppingBag size={18} strokeWidth={1.5} />
        <h2 className="text-2xl">Your order</h2>
      </div>
      <p className="mt-1 text-xs text-ink/50">From {shop.name}</p>

      {items.length === 0 ? (
        <p className="mt-6 text-sm text-ink/50">Nothing added yet.</p>
      ) : (
        <ul className="mt-6 space-y-3 text-sm">
          {items.map(({ product, quantity }) => (
            <li key={product.id} className="flex justify-between gap-4">
              <span className="text-ink/70">
                {product.name} × {quantity}
              </span>
              <span className="shrink-0">{formatRwf(product.price * quantity)}</span>
            </li>
          ))}
        </ul>
      )}

      <dl className="mt-6 space-y-2 border-t border-ink/10 pt-4 text-sm">
        <div className="flex justify-between">
          <dt className="text-ink/60">Items</dt>
          <dd>{formatRwf(subtotal)}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-ink/60">Delivery</dt>
          <dd>{formatRwf(shop.deliveryFee)}</dd>
        </div>
        <div className="flex justify-between font-medium">
          <dt>Total</dt>
          <dd>{formatRwf(total)}</dd>
        </div>
      </dl>

      <label htmlFor="delivery-date" className="mt-6 block text-sm font-medium">
        Delivery date
      </label>
      <input
        id="delivery-date"
        type="date"
        value={date}
        onChange={(event) => setDate(event.target.value)}
        className={inputClass}
      />

      <p className="mt-4 text-sm font-medium">Delivery time</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {slots.map((item) => (
          <button key={item} type="button" onClick={() => setSlot(item)} className={chipClass(slot === item)}>
            {item}
          </button>
        ))}
      </div>

      <label htmlFor="delivery-address" className="mt-4 block text-sm font-medium">
        Address <span className="text-ink/40">(optional)</span>
      </label>
      <input
        id="delivery-address"
        type="text"
        placeholder="e.g. KG 11 Ave, blue gate"
        value={address}
        onChange={(event) => setAddress(event.target.value)}
        className={inputClass}
      />

      <p className="mt-4 text-sm font-medium">Pay with</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {payMethods.map((item) => (
          <button key={item} type="button" onClick={() => setMethod(item)} className={chipClass(method === item)}>
            {item}
          </button>
        ))}
      </div>

      <label htmlFor="pay-phone" className="mt-4 block text-sm font-medium">
        {method} number
      </label>
      <div className="mt-2 flex items-center rounded-xl border border-ink/15 bg-white/60 focus-within:border-ink">
        <span className="border-r border-ink/10 px-4 text-sm text-ink/60">+250</span>
        <input
          id="pay-phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder={method === "MoMo" ? "78 123 4567" : "72 123 4567"}
          value={phone}
          onChange={(event) => setPhone(event.target.value)}
          className="w-full bg-transparent px-4 py-3 text-sm outline-none placeholder:text-ink/30"
        />
      </div>

      {error && <p className="mt-4 text-sm text-red-700">{error}</p>}

      <button
        type="button"
        onClick={handlePay}
        disabled={items.length === 0}
        className="mt-6 w-full rounded-full bg-ink py-3 text-sm text-cream transition-colors hover:bg-ink/85 disabled:cursor-not-allowed disabled:opacity-30"
      >
        Pay {formatRwf(total)}
      </button>
      <p className="mt-3 text-center text-xs text-ink/50">
        KoFi holds your money until delivery is confirmed.
      </p>
    </aside>
  );
}