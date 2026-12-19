"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ShieldCheck, ShoppingBag } from "lucide-react";
import { PayFields } from "@/components/pay-fields";
import { Quantity } from "@/components/quantity";
import { Button, ButtonLink } from "@/components/ui/button";
import { Field, FormError, SlotPicker, inputClass } from "@/components/ui/form";
import { IconTile, cardClass } from "@/components/ui/layout";
import { useAction } from "@/components/use-action";
import { createOrder } from "@/lib/actions/orders";
import { authClient } from "@/lib/auth-client";
import { formatRwf, hasRealName, todayInKigali } from "@/lib/format";
import type { CatalogShop } from "@/lib/queries/catalog";
import { checkPayPhone } from "@/lib/validation";
import { useT } from "@/i18n/client";

type Props = {
  asksPhone: boolean; // a payment request goes to the phone after ordering
  shop: CatalogShop;
  area: string;
  lines: { product: CatalogShop["products"][number]; quantity: number }[];
  subtotal: number;
  onArea: (area: string) => void;
  onQuantity: (productId: string, quantity: number) => void;
  onOrdered: () => void;
};

export function CheckoutPanel({ asksPhone, shop, area, lines, subtotal, onArea, onQuantity, onOrdered }: Props) {
  const t = useT();
  const router = useRouter();
  const { data: session, isPending, refetch } = authClient.useSession();
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [date, setDate] = useState("");
  const [slot, setSlot] = useState("MORNING");
  const [method, setMethod] = useState("MOMO");
  const [phone, setPhone] = useState("");
  const { pending, error, setError, run } = useAction();

  const total = subtotal + shop.deliveryFee;
  const needsName = session ? !hasRealName(session.user.name) : false;

  function submit(event: React.FormEvent) {
    event.preventDefault();
    if (needsName && name.trim().length < 2) return setError("Tell us your name.");
    if (!area) return setError("Choose your delivery area.");
    if (address.trim().length < 5) {
      return setError("Add your street or house details so the driver can find you.");
    }
    if (!date || date < todayInKigali()) return setError("Choose today or a later date.");
    const pay = checkPayPhone(method, phone);
    if (!pay.ok) return setError(pay.error);

    run(
      () =>
        createOrder({
          shopId: shop.id,
          items: lines.map((line) => ({ productId: line.product.id, quantity: line.quantity })),
          area,
          address,
          date,
          slot,
          method,
          payPhone: phone,
          name: needsName ? name : undefined,
        }),
      (result) => {
        onOrdered();
        if (needsName) refetch();
        router.push(`/orders/${result.orderId}`);
      },
    );
  }

  return (
    <aside id="checkout" aria-label={t("Your order")} className={`${cardClass} h-fit p-6 sm:p-7 lg:sticky lg:top-24 lg:max-h-[calc(100dvh-7.5rem)] lg:overflow-y-auto`}>
      <div className="flex items-center gap-3">
        <IconTile icon={ShoppingBag} />
        <div>
          <h2 className="text-xl">{t("Your order")}</h2>
          <p className="text-sm text-fg/65">{t("From {}", shop.name)}</p>
        </div>
      </div>

      {lines.length === 0 ? (
        <p className="mt-6 rounded-2xl bg-faint p-5 text-fg/70">
          {t("Your order is empty. Press")}{" "}<strong className="font-medium text-fg">{t("Add")}</strong>{" "}{t("on the products you need.")}
        </p>
      ) : (
        <>
          <ul className="mt-6 divide-y divide-fg/10 border-y border-fg/10">
            {lines.map(({ product, quantity }) => (
              <li key={product.id} className="flex items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="text-sm font-medium">{product.name}</p>
                  <p className="text-sm text-fg/65">{formatRwf(product.price * quantity)}</p>
                </div>
                <Quantity
                  name={product.name}
                  value={quantity}
                  onChange={(value) => onQuantity(product.id, value)}
                />
              </li>
            ))}
          </ul>
          <dl className="mt-4 grid gap-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-fg/65">{t("Items")}</dt>
              <dd>{formatRwf(subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-fg/65">{t("Delivery")}</dt>
              <dd>{formatRwf(shop.deliveryFee)}</dd>
            </div>
            <div className="flex justify-between text-base font-medium">
              <dt>{t("Total")}</dt>
              <dd>{formatRwf(total)}</dd>
            </div>
          </dl>

          {isPending ? (
            <div className="mt-6 h-12 animate-pulse rounded-full bg-faint" />
          ) : !session ? (
            <div className="mt-6">
              <ButtonLink href="/login?next=/materials" className="w-full">
                {t("Log in to order")}
              </ButtonLink>
              <p className="mt-3 text-center text-sm text-fg/65">
                {t("It takes a minute. Your order stays here.")}
              </p>
            </div>
          ) : (
            <form onSubmit={submit} noValidate className="mt-7 grid gap-5 border-t border-fg/10 pt-6">
              {needsName && (
                <Field id="order-name" label={t("Your name")}>
                  <input
                    id="order-name"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    autoComplete="name"
                    className={inputClass}
                  />
                </Field>
              )}
              <Field id="order-area" label={t("Delivery area")}>
                <select
                  id="order-area"
                  value={area}
                  onChange={(event) => onArea(event.target.value)}
                  className={inputClass}
                >
                  <option value="">{t("Choose your area")}</option>
                  {shop.deliversTo.map((item) => (
                    <option key={item} value={item}>{item}</option>
                  ))}
                </select>
              </Field>
              <Field id="order-address" label={t("Street or house details")}>
                <input
                  id="order-address"
                  value={address}
                  onChange={(event) => setAddress(event.target.value)}
                  placeholder={t("KG 11 Ave, blue gate")}
                  autoComplete="street-address"
                  className={inputClass}
                />
              </Field>
              <Field id="order-date" label={t("Delivery date")}>
                <input
                  id="order-date"
                  type="date"
                  min={todayInKigali()}
                  value={date}
                  onChange={(event) => setDate(event.target.value)}
                  className={inputClass}
                />
              </Field>
              <SlotPicker name="order-slot" value={slot} onChange={setSlot} />
              <PayFields
                idPrefix="order-pay"
                method={method}
                phone={phone}
                onMethod={setMethod}
                onPhone={setPhone}
              />
              <FormError>{error}</FormError>
              <Button type="submit" pending={pending} className="w-full">
                {t("Place order · {}", formatRwf(total))}
              </Button>
              <p className="flex items-start gap-2 text-sm text-fg/65">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                {asksPhone
                  ? t("Next, you approve the payment on your phone. KoFi holds the money until your delivery arrives.")
                  : t("You don't pay now. We contact you on this number to collect the payment, and hold it until your delivery arrives.")}
              </p>
            </form>
          )}
        </>
      )}
    </aside>
  );
}
