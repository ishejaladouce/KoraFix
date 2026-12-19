"use client";

import { Field, choiceClass, inputClass } from "@/components/ui/form";
import { authClient } from "@/lib/auth-client";
import { formatPhone } from "@/lib/format";
import { METHOD_LABEL } from "@/lib/status";
import { PAY_METHODS } from "@/lib/validation";
import { useT } from "@/i18n/client";

/** Choose MoMo or Airtel Money and the number that will pay */
export function PayFields({
  idPrefix,
  method,
  phone,
  onMethod,
  onPhone,
}: {
  idPrefix: string;
  method: string;
  phone: string;
  onMethod: (value: string) => void;
  onPhone: (value: string) => void;
}) {
  const t = useT();
  const { data: session } = authClient.useSession();
  const myPhone = (session?.user as { phoneNumber?: string | null } | undefined)?.phoneNumber;

  return (
    <div className="grid gap-4">
      <fieldset>
        <legend className="mb-2 text-sm font-medium">{t("Pay with")}</legend>
        <div className="grid grid-cols-2 gap-2">
          {PAY_METHODS.map((item) => (
            <label key={item} className={`${choiceClass(method === item)} px-3 py-3 text-sm font-medium`}>
              <input
                type="radio"
                name={`${idPrefix}-method`}
                value={item}
                checked={method === item}
                onChange={() => onMethod(item)}
                className="sr-only"
              />
              {METHOD_LABEL[item]}
            </label>
          ))}
        </div>
      </fieldset>
      <Field id={`${idPrefix}-phone`} label={t("{} number", METHOD_LABEL[method as "MOMO"])}>
        <input
          id={`${idPrefix}-phone`}
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder={method === "MOMO" ? "078 123 4567" : "072 123 4567"}
          value={phone}
          onChange={(event) => onPhone(event.target.value)}
          className={inputClass}
        />
      </Field>
      {myPhone && !phone && (
        <button
          type="button"
          onClick={() => {
            onMethod(/^\+2507[23]/.test(myPhone) ? "AIRTEL_MONEY" : "MOMO");
            onPhone(myPhone);
          }}
          className="-mt-2 min-h-10 justify-self-start text-sm font-medium underline decoration-fg/30 underline-offset-4 hover:decoration-fg"
        >
          {t("Use my number, {}", formatPhone(myPhone))}
        </button>
      )}
    </div>
  );
}
