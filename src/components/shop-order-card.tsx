"use client";

import { CalendarDays, MapPin, Phone, ShieldCheck, TriangleAlert } from "lucide-react";
import { CodeForm } from "@/components/code-form";
import { OrderBadge } from "@/components/status-badge";
import { toast } from "@/components/toast";
import { Button } from "@/components/ui/button";
import { ConfirmButton } from "@/components/ui/confirm";
import { FormError } from "@/components/ui/form";
import { cardClass } from "@/components/ui/layout";
import { useAction } from "@/components/use-action";
import { deliverOrder, moveOrder } from "@/lib/actions/shop";
import { formatPhone, formatRwf, shortRef } from "@/lib/format";
import type { ShopOrder } from "@/lib/queries/shop";
import { SLOT_LABEL } from "@/lib/status";
import { useT } from "@/i18n/client";

export function ShopOrderCard({ order }: { order: ShopOrder }) {
  const t = useT();
  const { pending, error, run } = useAction();
  const subtotal = order.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const paid = order.payments.some((payment) => payment.status === "HELD");
  const phone = order.customer.phoneNumber;

  return (
    <article className={`${cardClass} grid gap-6 p-5 sm:p-7 lg:grid-cols-[1fr_300px] lg:gap-10`}>
      <div>
        <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
          <div>
            <p className="text-sm text-muted">{t("Order {}", shortRef(order.id))}</p>
            <h3 className="mt-0.5 text-xl">{order.customerName}</h3>
          </div>
          <OrderBadge status={order.status} />
        </div>

        <ul className="mt-4 divide-y divide-fg/10 border-y border-fg/10">
          {order.items.map((item) => (
            <li key={item.id} className="flex justify-between gap-4 py-2.5">
              <span>
                <strong className="font-medium">{item.quantity} ×</strong> {item.product.name}{" "}
                <span className="text-sm text-fg/65">({item.product.unit})</span>
              </span>
              <span className="shrink-0">{formatRwf(item.price * item.quantity)}</span>
            </li>
          ))}
        </ul>
        <p className="mt-3 flex justify-between gap-4 text-sm text-fg/70">
          <span>{t("Delivery")}</span>
          <span>{formatRwf(order.deliveryFee)}</span>
        </p>
        <p className="mt-1 flex justify-between gap-4 font-medium">
          <span>{t("You receive")}</span>
          <span>{formatRwf(subtotal + order.deliveryFee)}</span>
        </p>
      </div>

      <div className="flex flex-col gap-4">
        <div className="grid gap-2 text-fg/75">
          <p className="flex items-start gap-2">
            <CalendarDays className="mt-1 h-4 w-4 shrink-0" aria-hidden="true" />
            {t.day(order.deliveryDate)}, {t.say(SLOT_LABEL[order.deliverySlot]).toLowerCase()}
          </p>
          <p className="flex items-start gap-2">
            <MapPin className="mt-1 h-4 w-4 shrink-0" aria-hidden="true" />
            {[order.address, order.area].filter(Boolean).join(", ")}
          </p>
          {phone && (
            <a href={`tel:${phone}`} className="flex items-start gap-2 underline decoration-fg/30 underline-offset-4 hover:text-fg">
              <Phone className="mt-1 h-4 w-4 shrink-0" aria-hidden="true" />
              {formatPhone(phone)}
            </a>
          )}
          <p className="flex items-start gap-2">
            {paid ? (
              <ShieldCheck className="mt-1 h-4 w-4 shrink-0 text-fg" aria-hidden="true" />
            ) : (
              <TriangleAlert className="mt-1 h-4 w-4 shrink-0 text-fg" aria-hidden="true" />
            )}
            {paid ? t("Paid. KoFi holds the money for you.") : t("The customer has not paid yet.")}
          </p>
        </div>

        <div className="mt-auto grid gap-2">
          {order.status === "PLACED" && (
            <Button
              pending={pending}
              onClick={() =>
                run(
                  () => moveOrder(order.id, "confirm"),
                  () => toast(t("Order confirmed. The customer can see it.")),
                )
              }
            >
              {t("Confirm order")}
            </Button>
          )}
          {order.status === "CONFIRMED" && (
            <Button
              pending={pending}
              onClick={() =>
                run(
                  () => moveOrder(order.id, "send"),
                  () => toast(t("The customer knows it is on the way.")),
                )
              }
            >
              {t("Driver has left")}
            </Button>
          )}
          {(order.status === "PLACED" || order.status === "CONFIRMED") && (
            <div className="flex justify-center">
              <ConfirmButton
                label={t("Can't deliver this order")}
                question={t("Reject this order?")}
                confirmLabel={t("Yes, reject")}
                pending={pending}
                onConfirm={() => run(() => moveOrder(order.id, "reject"))}
              />
            </div>
          )}
          {order.status === "OUT_FOR_DELIVERY" ? (
            <CodeForm
              id={`delivery-${order.id}`}
              label={t("Type the customer's 4-digit code")}
              button={t("Delivered")}
              pending={pending}
              error={error}
              onSubmit={(code) =>
                run(
                  () => deliverOrder(order.id, code),
                  () => toast(t("Delivered! The order is complete.")),
                )
              }
            />
          ) : (
            <FormError>{error}</FormError>
          )}
        </div>
      </div>
    </article>
  );
}
