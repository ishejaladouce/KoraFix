"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, HardHat, Info, ShieldCheck, Store, User } from "lucide-react";
import { PhoneInput } from "@/components/phone-input";
import { Button } from "@/components/ui/button";
import { Field, FormError, inputClass } from "@/components/ui/form";
import { panelClass } from "@/components/ui/panel";
import { authClient } from "@/lib/auth-client";
import { getSignUpCode } from "@/lib/actions/accounts";
import { demoLogin } from "@/lib/actions/demo";
import type { DemoRole } from "@/lib/demo";
import { updateName } from "@/lib/actions/jobs";
import { formatPhone, hasRealName } from "@/lib/format";
import { safePath } from "@/lib/safe-path";
import { toRwandaPhone } from "@/lib/validation";
import { useT } from "@/i18n/client";

const workLink =
  "flex min-h-12 items-center justify-center gap-2 rounded-2xl border border-fg/15 px-3 text-sm font-medium transition hover:border-fg";

const OFFLINE = "We could not reach KoFi. Check your internet and try again.";
const SUSPENDED = "Your account is suspended. Please contact KoFi, and we will help you.";

/** One form for both pages. Creating an account also asks for a name. */
const DEMO_BUTTONS = [
  { role: "CUSTOMER", label: "Customer", icon: User },
  { role: "FUNDI", label: "Fundi", icon: HardHat },
  { role: "SHOP", label: "Shop", icon: Store },
  { role: "ADMIN", label: "Admin", icon: ShieldCheck },
] as const;

export function LoginForm({ signUp = false, demo = false }: { signUp?: boolean; demo?: boolean }) {
  const t = useT();
  const { refetch } = authClient.useSession();
  const params = useSearchParams();
  const next = safePath(params.get("next"));
  const suspended = params.get("suspended") === "1";
  const [step, setStep] = useState<"phone" | "code">("phone");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [shownCode, setShownCode] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [resent, setResent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [opening, setOpening] = useState<DemoRole | null>(null);
  const fullPhone = toRwandaPhone(phone);
  const keepNext = next ? `?next=${encodeURIComponent(next)}` : "";

  async function sendCode(again = false) {
    setError("");
    setResent(false);
    if (signUp && name.trim().length < 2) return setError("Enter your full name.");
    if (!fullPhone) return setError("Enter a valid MTN or Airtel number, like 788 123 456.");

    setLoading(true);
    const result = await authClient.phoneNumber
      .sendOtp({ phoneNumber: fullPhone })
      .catch(() => ({ error: { status: 0 } }));
    // Only for testing, and only for new numbers: see src/lib/actions/accounts.ts
    setShownCode(signUp && !result.error ? await getSignUpCode(fullPhone).catch(() => null) : null);
    setLoading(false);

    if (result.error) {
      return setError(
        result.error.status === 429
          ? "Too many tries. Wait a minute, then try again."
          : result.error.status === 0
            ? OFFLINE
            : "We couldn't send the code. Please try again.",
      );
    }
    setCode("");
    setResent(again);
    setStep("code");
  }

  async function verifyCode(value: string) {
    if (loading || !fullPhone) return;
    setError("");
    setResent(false);
    if (value.length !== 6) return setError("Enter the 6-digit code.");

    setLoading(true);
    const result = await authClient.phoneNumber
      .verify({ phoneNumber: fullPhone, code: value })
      .catch(() => ({ data: null, error: { status: 0 } }));

    if (result.error) {
      setLoading(false);
      setCode("");
      return setError(
        result.error.status === 0
          ? OFFLINE
          : "code" in result.error && result.error.code === "ACCOUNT_SUSPENDED"
            ? SUSPENDED
            : "That code is wrong or has expired. Try again.",
      );
    }
    // Someone who already had an account keeps the name they chose before
    const oldName = result.data && "user" in result.data ? result.data.user?.name : undefined;
    if (signUp && !(oldName && hasRealName(oldName))) {
      await updateName(name).catch(() => null);
      refetch(); // so the menu shows the name at once
    }
    // "/dashboard" sends everyone to their own page (see src/proxy.ts)
    const path = next ?? "/dashboard";
    const named = (oldName && hasRealName(oldName)) || signUp;
    // A full load, so every part of the page knows who is here
    window.location.replace(named ? path : `/welcome?next=${encodeURIComponent(path)}`);
  }

  async function openDemo(role: DemoRole) {
    setError("");
    setOpening(role);
    const result = await demoLogin(role).catch(() => ({ ok: false as const, error: OFFLINE }));
    if (!result.ok) {
      setOpening(null);
      return setError(result.error);
    }
    window.location.replace(next ?? "/dashboard");
  }

  if (step === "phone") {
    return (
      <form
        onSubmit={(event) => {
          event.preventDefault();
          sendCode();
        }}
        noValidate
        className={panelClass}
      >
        <h1 className="text-2xl">{signUp ? t("Create your account") : t("Log in")}</h1>
        <p className="mt-3 leading-relaxed text-fg/70">
          {signUp
            ? t("Book repairs, compare prices and follow every job. It is free, and there is no password.")
            : t("Enter your phone number and we will send you a 6-digit code. No password needed.")}
        </p>
        {(suspended || next) && (
          <p role="status" className="mt-6 flex gap-3 rounded-2xl border border-fg/20 bg-faint px-4 py-3 text-sm leading-relaxed">
            <Info className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
            <span>
              {suspended
                ? t("Your account is suspended. Please contact KoFi, and we will help you.")
                : t("Please log in first. Then we bring you back to where you were.")}{" "}
              {suspended && (
                <Link href="/contact" className="font-medium underline underline-offset-4">
                  {t("Contact us")}
                </Link>
              )}
            </span>
          </p>
        )}
        <div className="mt-7 grid gap-5">
          {signUp && (
            <Field id="name" label={t("Full name")}>
              <input
                id="name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                autoComplete="name"
                maxLength={60}
                className={inputClass}
              />
            </Field>
          )}
          <Field id="phone" label={t("Phone number")}>
            <PhoneInput id="phone" value={phone} onChange={setPhone} describedBy={error ? "login-error" : undefined} />
          </Field>
        </div>
        <div className="mt-5 grid gap-4">
          <FormError id="login-error">{error}</FormError>
          <Button type="submit" pending={loading}>
            {signUp ? t("Create account") : t("Send code")}
          </Button>
        </div>
        <p className="mt-5 text-center">
          <span className="text-fg/70">{signUp ? t("Already have an account?") : t("New to KoFi?")}</span>{" "}
          <Link
            href={`${signUp ? "/login" : "/signup"}${keepNext}`}
            className="font-medium underline underline-offset-4"
          >
            {signUp ? t("Log in") : t("Create an account")}
          </Link>
        </p>
        {demo && !signUp && (
          <div className="mt-6 border-t border-fg/10 pt-6">
            <p className="text-sm text-fg/70">{t("Demo: open KoFi as")}</p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {DEMO_BUTTONS.map(({ role, label, icon: Icon }) => (
                <button
                  key={role}
                  type="button"
                  onClick={() => openDemo(role)}
                  disabled={opening !== null}
                  aria-busy={opening === role}
                  className={`${workLink} disabled:opacity-60`}
                >
                  <Icon className={`h-4 w-4 shrink-0 ${opening === role ? "animate-pulse" : ""}`} strokeWidth={1.5} aria-hidden="true" />
                  {opening === role ? t("Opening…") : t(label)}
                </button>
              ))}
            </div>
          </div>
        )}
        {signUp && (
          <div className="mt-6 border-t border-fg/10 pt-6">
            <p className="text-sm text-fg/70">{t("Want to earn with KoFi? Apply first, then log in with the same number.")}</p>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              <Link href="/join" className={workLink}>
                <HardHat className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                {t("I am a fundi")}
              </Link>
              <Link href="/partners" className={workLink}>
                <Store className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                {t("I have a shop")}
              </Link>
            </div>
          </div>
        )}
        <p className="mt-5 text-center text-sm leading-relaxed text-fg/65">
          {t("By continuing you agree to our")}{" "}
          <Link href="/terms" className="underline underline-offset-4 hover:text-fg">
            {t("terms")}
          </Link>{" "}{t("and")}{" "}
          <Link href="/privacy" className="underline underline-offset-4 hover:text-fg">
            {t("privacy policy")}
          </Link>
          .
        </p>
      </form>
    );
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        verifyCode(code);
      }}
      noValidate
      className={panelClass}
    >
      <button
        type="button"
        onClick={() => {
          setStep("phone");
          setError("");
        }}
        className="-mt-2 inline-flex min-h-10 items-center gap-1.5 text-sm text-fg/70 hover:text-fg"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        {t("Change number")}
      </button>
      <h1 className="mt-3 text-2xl">{t("Enter your code")}</h1>
      <p className="mt-3 leading-relaxed text-fg/70">
        {t("We sent 6 digits to")}{" "}
        <strong className="font-medium text-fg">{formatPhone(fullPhone ?? phone)}</strong>.
      </p>
      <label htmlFor="code" className="mt-7 mb-2 block text-sm font-medium">
        {t("6-digit code")}
      </label>
      <input
        id="code"
        type="text"
        inputMode="numeric"
        autoComplete="one-time-code"
        autoFocus
        maxLength={6}
        value={code}
        onChange={(event) => {
          const digits = event.target.value.replace(/\D/g, "");
          setCode(digits);
          if (digits.length === 6) verifyCode(digits);
        }}
        className="w-full rounded-2xl border border-fg/15 bg-surface py-3.5 pl-[0.5em] text-center font-heading text-3xl font-semibold tracking-[0.5em] transition focus:border-fg focus:ring-4 focus:ring-fg/15"
        aria-invalid={Boolean(error)}
        aria-describedby={error ? "login-error" : undefined}
      />
      <div className="mt-5 grid gap-3">
        <FormError id="login-error">{error}</FormError>
        <Button type="submit" pending={loading}>
          {signUp ? t("Create account") : t("Log in")}
        </Button>
        <Button variant="ghost" onClick={() => sendCode(true)} disabled={loading}>
          {t("Send a new code")}
        </Button>
      </div>
      <p role="status" className="text-center text-sm text-fg/70">
        {resent && t("A new code is on its way.")}
      </p>
      {shownCode && (
        <p className="mt-4 rounded-2xl border border-fg/20 bg-faint px-4 py-3 text-center text-sm text-fg/75">
          {t("Test mode: your code is")}{" "}<strong className="font-medium text-fg tabular-nums">{shownCode}</strong>
        </p>
      )}
      {!shownCode && process.env.NODE_ENV !== "production" && (
        <p className="mt-4 rounded-2xl bg-faint px-4 py-3 text-center text-sm text-fg/70">
          {t("Testing: the code appears in the VS Code terminal.")}
        </p>
      )}
    </form>
  );
}
