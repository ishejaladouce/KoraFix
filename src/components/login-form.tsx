"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { PhoneInput } from "@/components/phone-input";
import { Button } from "@/components/ui/button";
import { FormError } from "@/components/ui/form";
import { panelClass } from "@/components/ui/panel";
import { authClient } from "@/lib/auth-client";
import { formatPhone } from "@/lib/format";
import { toRwandaPhone } from "@/lib/validation";

const OFFLINE = "We could not reach KoFi. Check your internet and try again.";

/** Only follow links that stay on this website */
function safePath(next: string | null) {
  if (!next?.startsWith("/")) return null;
  const url = new URL(next, window.location.origin);
  return url.origin === window.location.origin ? url.pathname + url.search : null;
}

export function LoginForm() {
  const router = useRouter();
  const next = useSearchParams().get("next");
  const [step, setStep] = useState<"phone" | "code">("phone");
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [resent, setResent] = useState(false);
  const [loading, setLoading] = useState(false);
  const fullPhone = toRwandaPhone(phone);

  async function sendCode(again = false) {
    setError("");
    setResent(false);
    if (!fullPhone) return setError("Enter a valid MTN or Airtel number, like 788 123 456.");

    setLoading(true);
    const result = await authClient.phoneNumber
      .sendOtp({ phoneNumber: fullPhone })
      .catch(() => ({ error: { status: 0 } }));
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
      .catch(() => ({ error: { status: 0 } }));

    if (result.error) {
      setLoading(false);
      setCode("");
      return setError(
        result.error.status === 0 ? OFFLINE : "That code is wrong or has expired. Try again.",
      );
    }
    router.replace(safePath(next) ?? "/dashboard");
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
        <h1 className="text-3xl">Log in or sign up</h1>
        <p className="mt-3 leading-relaxed text-ink/70">
          Enter your phone number and we will send you a 6-digit code. No password needed.
        </p>
        <label htmlFor="phone" className="mt-7 mb-2 block text-sm font-medium">
          Phone number
        </label>
        <PhoneInput id="phone" value={phone} onChange={setPhone} describedBy={error ? "login-error" : undefined} />
        <div className="mt-5 grid gap-4">
          <FormError id="login-error">{error}</FormError>
          <Button type="submit" pending={loading}>
            Send code
          </Button>
        </div>
        <p className="mt-5 text-center text-sm leading-relaxed text-ink/65">
          By continuing you agree to our{" "}
          <Link href="/terms" className="underline underline-offset-4 hover:text-ink">
            terms
          </Link>{" "}
          and{" "}
          <Link href="/privacy" className="underline underline-offset-4 hover:text-ink">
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
        className="-mt-2 inline-flex min-h-10 items-center gap-1.5 text-sm text-ink/70 hover:text-ink"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Change number
      </button>
      <h1 className="mt-3 text-3xl">Enter your code</h1>
      <p className="mt-3 leading-relaxed text-ink/70">
        We sent 6 digits to <strong className="font-medium text-ink">{formatPhone(fullPhone ?? phone)}</strong>.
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
        className="w-full rounded-2xl border border-ink/15 bg-white py-3.5 pl-[0.5em] text-center font-heading text-3xl font-semibold tracking-[0.5em] transition focus:border-ink focus:ring-4 focus:ring-beige"
        aria-invalid={Boolean(error)}
        aria-describedby={error ? "login-error" : undefined}
      />
      <div className="mt-5 grid gap-3">
        <FormError id="login-error">{error}</FormError>
        <Button type="submit" pending={loading}>
          Log in
        </Button>
        <Button variant="ghost" onClick={() => sendCode(true)} disabled={loading}>
          Send a new code
        </Button>
      </div>
      <p role="status" className="text-center text-sm text-ink/70">
        {resent && "A new code is on its way."}
      </p>
      {process.env.NODE_ENV !== "production" && (
        <p className="mt-4 rounded-2xl bg-cream px-4 py-3 text-center text-sm text-ink/70">
          Testing: the code appears in the VS Code terminal.
        </p>
      )}
    </form>
  );
}
