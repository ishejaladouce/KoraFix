"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Loader2 } from "lucide-react";
import { authClient } from "@/lib/auth-client";

export function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next");

  const [step, setStep] = useState<"phone" | "code">("phone");
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // "0788 123 456" or "788123456" -> "788123456"
  const local = phone.replace(/\s+/g, "").replace(/^0/, "");
  const fullPhone = `+250${local}`;
  const phoneIsValid = /^7[2389]\d{7}$/.test(local);

  async function sendCode(event?: React.FormEvent) {
    event?.preventDefault();
    setError(null);

    if (!phoneIsValid) {
      setError("Enter a valid MTN or Airtel number, like 788 123 456.");
      return;
    }

    setLoading(true);
    const { error } = await authClient.phoneNumber.sendOtp({
      phoneNumber: fullPhone,
    });
    setLoading(false);

    if (error) {
      setError("We couldn't send the code. Please try again.");
      return;
    }
    setCode("");
    setStep("code");
  }

  async function verifyCode(event: React.FormEvent) {
    event.preventDefault();
    setError(null);

    if (!/^\d{6}$/.test(code)) {
      setError("Enter the 6-digit code.");
      return;
    }

    setLoading(true);
    const { error } = await authClient.phoneNumber.verify({
      phoneNumber: fullPhone,
      code,
    });

    if (error) {
      setLoading(false);
      setError("That code is wrong or has expired. Try again.");
      return;
    }

    // Only allow safe, internal links
    const safeNext =
      next && next.startsWith("/") && !next.startsWith("//") ? next : null;

    router.replace(safeNext ?? "/dashboard");
    router.refresh();
  }

  return (
    <div className="rounded-3xl border border-ink/10 bg-white p-8 shadow-sm md:p-10">
      {step === "phone" ? (
        <form onSubmit={sendCode} noValidate>
          <p className="text-xs font-medium tracking-[0.18em] text-taupe uppercase">
            Welcome back
          </p>
          <h1 className="mt-3 text-3xl">Log in to KoFi</h1>
          <p className="mt-2 text-ink/70">
            Enter your phone number. We&apos;ll send you a 6-digit code.
          </p>

          <label htmlFor="phone" className="mt-8 block text-sm font-medium">
            Phone number
          </label>
          <div className="mt-2 flex items-center rounded-2xl border border-ink/15 bg-white focus-within:border-ink/50">
            <span className="border-r border-ink/10 px-4 py-3.5 text-ink/60">
              +250
            </span>
            <input
              id="phone"
              type="tel"
              inputMode="numeric"
              autoComplete="tel-national"
              placeholder="788 123 456"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="min-w-0 flex-1 bg-transparent px-4 py-3.5 text-base outline-none"
              aria-invalid={Boolean(error)}
              aria-describedby={error ? "login-error" : undefined}
            />
          </div>

          {error && (
            <p id="login-error" role="alert" className="mt-3 text-sm text-red-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-ink px-6 py-3.5 text-sm font-medium text-white transition hover:bg-ink/85 disabled:opacity-60"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            Send code
          </button>
        </form>
      ) : (
        <form onSubmit={verifyCode} noValidate>
          <button
            type="button"
            onClick={() => {
              setStep("phone");
              setError(null);
            }}
            className="inline-flex items-center gap-1.5 text-sm text-ink/60 hover:text-ink"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Change number
          </button>

          <h1 className="mt-4 text-3xl">Enter your code</h1>
          <p className="mt-2 text-ink/70">
            We sent a 6-digit code to{" "}
            <span className="font-medium text-ink">{fullPhone}</span>.
          </p>

          <label htmlFor="code" className="mt-8 block text-sm font-medium">
            6-digit code
          </label>
          <input
            id="code"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            placeholder="123456"
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
            className="mt-2 w-full rounded-2xl border border-ink/15 px-4 py-3.5 text-center text-2xl tracking-[0.5em] outline-none focus:border-ink/50"
            aria-invalid={Boolean(error)}
            aria-describedby={error ? "login-error" : undefined}
          />

          {error && (
            <p id="login-error" role="alert" className="mt-3 text-sm text-red-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-ink px-6 py-3.5 text-sm font-medium text-white transition hover:bg-ink/85 disabled:opacity-60"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            Log in
          </button>

          <button
            type="button"
            onClick={() => sendCode()}
            disabled={loading}
            className="mt-4 w-full text-sm text-ink/60 underline underline-offset-4 hover:text-ink"
          >
            Send a new code
          </button>

          {process.env.NODE_ENV !== "production" && (
            <p className="mt-6 rounded-2xl bg-beige px-4 py-3 text-sm text-ink/70">
              Testing: the code appears in the VS Code terminal.
            </p>
          )}
        </form>
      )}
    </div>
  );
}