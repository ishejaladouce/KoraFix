"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, HardHat, Store } from "lucide-react";
import { PhoneInput } from "@/components/phone-input";
import { Button } from "@/components/ui/button";
import { Field, FormError, inputClass } from "@/components/ui/form";
import { panelClass } from "@/components/ui/panel";
import { authClient } from "@/lib/auth-client";
import { getSignUpCode } from "@/lib/actions/accounts";
import { updateName } from "@/lib/actions/jobs";
import { formatPhone, hasRealName } from "@/lib/format";
import { toRwandaPhone } from "@/lib/validation";

const workLink =
  "flex min-h-12 items-center justify-center gap-2 rounded-2xl border border-fg/15 px-3 text-sm font-medium transition hover:border-fg";

const OFFLINE = "We could not reach KoFi. Check your internet and try again.";

/** Only follow links that stay on this website */
function safePath(next: string | null) {
  if (!next?.startsWith("/")) return null;
  const url = new URL(next, window.location.origin);
  return url.origin === window.location.origin ? url.pathname + url.search : null;
}

/** One form for both pages. Creating an account also asks for a name. */
export function LoginForm({ signUp = false }: { signUp?: boolean }) {
  const router = useRouter();
  const { refetch } = authClient.useSession();
  const next = useSearchParams().get("next");
  const [step, setStep] = useState<"phone" | "code">("phone");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [shownCode, setShownCode] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [resent, setResent] = useState(false);
  const [loading, setLoading] = useState(false);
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
        result.error.status === 0 ? OFFLINE : "That code is wrong or has expired. Try again.",
      );
    }
    // Someone who already had an account keeps the name they chose before
    const oldName = result.data && "user" in result.data ? result.data.user?.name : undefined;
    if (signUp && !(oldName && hasRealName(oldName))) {
      await updateName(name).catch(() => null);
      refetch(); // so the menu shows the name at once
    }
    // "/dashboard" sends everyone to their own page (see src/proxy.ts)
    const path = safePath(next);
    if (!path) return window.location.replace("/dashboard");
    router.replace(path);
    router.refresh();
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
        <h1 className="text-3xl">{signUp ? "Create your account" : "Log in"}</h1>
        <p className="mt-3 leading-relaxed text-fg/70">
          {signUp
            ? "Book repairs, compare prices and follow every job. It is free, and there is no password."
            : "Enter your phone number and we will send you a 6-digit code. No password needed."}
        </p>
        <div className="mt-7 grid gap-5">
          {signUp && (
            <Field id="name" label="Full name">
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
          <Field id="phone" label="Phone number">
            <PhoneInput id="phone" value={phone} onChange={setPhone} describedBy={error ? "login-error" : undefined} />
          </Field>
        </div>
        <div className="mt-5 grid gap-4">
          <FormError id="login-error">{error}</FormError>
          <Button type="submit" pending={loading}>
            {signUp ? "Create account" : "Send code"}
          </Button>
        </div>
        <p className="mt-5 text-center">
          <span className="text-fg/70">{signUp ? "Already have an account?" : "New to KoFi?"}</span>{" "}
          <Link
            href={`${signUp ? "/login" : "/signup"}${keepNext}`}
            className="font-medium underline underline-offset-4"
          >
            {signUp ? "Log in" : "Create an account"}
          </Link>
        </p>
        {signUp && (
          <div className="mt-6 border-t border-fg/10 pt-6">
            <p className="text-sm text-fg/70">Want to earn with KoFi? Apply first, then log in with the same number.</p>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              <Link href="/join" className={workLink}>
                <HardHat className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                I am a fundi
              </Link>
              <Link href="/partners" className={workLink}>
                <Store className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                I have a shop
              </Link>
            </div>
          </div>
        )}
        <p className="mt-5 text-center text-sm leading-relaxed text-fg/65">
          By continuing you agree to our{" "}
          <Link href="/terms" className="underline underline-offset-4 hover:text-fg">
            terms
          </Link>{" "}
          and{" "}
          <Link href="/privacy" className="underline underline-offset-4 hover:text-fg">
            privacy policy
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
        Change number
      </button>
      <h1 className="mt-3 text-3xl">Enter your code</h1>
      <p className="mt-3 leading-relaxed text-fg/70">
        We sent 6 digits to{" "}
        <strong className="font-medium text-fg">{formatPhone(fullPhone ?? phone)}</strong>.
      </p>
      <label htmlFor="code" className="mt-7 mb-2 block text-sm font-medium">
        6-digit code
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
          {signUp ? "Create account" : "Log in"}
        </Button>
        <Button variant="ghost" onClick={() => sendCode(true)} disabled={loading}>
          Send a new code
        </Button>
      </div>
      <p role="status" className="text-center text-sm text-fg/70">
        {resent && "A new code is on its way."}
      </p>
      {shownCode && (
        <p className="mt-4 rounded-2xl border border-fg/20 bg-faint px-4 py-3 text-center text-sm text-fg/75">
          Test mode: your code is <strong className="font-medium text-fg tabular-nums">{shownCode}</strong>
        </p>
      )}
      {!shownCode && process.env.NODE_ENV !== "production" && (
        <p className="mt-4 rounded-2xl bg-faint px-4 py-3 text-center text-sm text-fg/70">
          Testing: the code appears in the VS Code terminal.
        </p>
      )}
    </form>
  );
}
