"use client";

import { useState } from "react";
import { ArrowLeft } from "lucide-react";

// MTN (78, 79) and Airtel (72, 73) numbers, without +250 or 0
const RWANDA_PHONE = /^7[2389]\d{7}$/;

function cleanPhone(value: string) {
  return value.replace(/\D/g, "").replace(/^(250|0)/, "");
}

function formatPhone(number: string) {
  return `+250 ${number.slice(0, 2)} ${number.slice(2, 5)} ${number.slice(5)}`;
}

export default function LoginPage() {
  const [step, setStep] = useState<"phone" | "code">("phone");
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  function handleSendCode(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const number = cleanPhone(phone);

    if (!RWANDA_PHONE.test(number)) {
      setError("Enter a valid MTN or Airtel number, like 78 123 4567.");
      return;
    }

    setError("");
    setPhone(number);
    // TODO (backend): send the SMS code to this number
    setStep("code");
  }

  function handleVerify(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!/^\d{6}$/.test(code)) {
      setError("Enter the 6-digit code.");
      return;
    }

    setError("");
    // TODO (backend): check the code and log the user in
    setMessage("Looks good. Login will work once the backend is ready.");
  }

  function changeNumber() {
    setStep("phone");
    setCode("");
    setError("");
    setMessage("");
  }

  return (
    <main className="mx-auto flex max-w-sm flex-col px-5 py-20">
      {step === "phone" ? (
        <>
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-taupe">
            Welcome
          </p>
          <h1 className="mt-4 text-4xl">Log in to KoFi</h1>
          <p className="mt-3 text-sm text-ink/60">
            Enter your phone number. We will send you a code.
          </p>

          <form onSubmit={handleSendCode} className="mt-10" noValidate>
            <label htmlFor="phone" className="text-sm font-medium">
              Phone number
            </label>
            <div className="mt-2 flex items-center rounded-xl border border-ink/15 bg-white/60 focus-within:border-ink">
              <span className="border-r border-ink/10 px-4 text-sm text-ink/60">
                +250
              </span>
              <input
                id="phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                placeholder="78 123 4567"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                className="w-full bg-transparent px-4 py-3 text-sm outline-none placeholder:text-ink/30"
              />
            </div>

            {error && <p className="mt-2 text-sm text-red-700">{error}</p>}

            <button
              type="submit"
              className="mt-6 w-full rounded-full bg-ink py-3 text-sm text-cream transition-colors hover:bg-ink/85"
            >
              Send code
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-ink/50">
            New to KoFi? Your account is created when you log in for the first
            time.
          </p>
        </>
      ) : (
        <>
          <button
            type="button"
            onClick={changeNumber}
            className="inline-flex items-center gap-2 self-start text-sm text-ink/60 transition-colors hover:text-ink"
          >
            <ArrowLeft size={16} strokeWidth={1.5} />
            Change number
          </button>

          <h1 className="mt-8 text-4xl">Enter your code</h1>
          <p className="mt-3 text-sm text-ink/60">
            We sent a 6-digit code to {formatPhone(phone)}.
          </p>

          <form onSubmit={handleVerify} className="mt-10" noValidate>
            <label htmlFor="code" className="text-sm font-medium">
              Code
            </label>
            <input
              id="code"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              placeholder="000000"
              value={code}
              onChange={(event) =>
                setCode(event.target.value.replace(/\D/g, ""))
              }
              className="mt-2 w-full rounded-xl border border-ink/15 bg-white/60 px-4 py-3 text-center text-lg tracking-[0.5em] outline-none placeholder:text-ink/20 focus:border-ink"
            />

            {error && <p className="mt-2 text-sm text-red-700">{error}</p>}
            {message && <p className="mt-2 text-sm text-ink/70">{message}</p>}

            <button
              type="submit"
              className="mt-6 w-full rounded-full bg-ink py-3 text-sm text-cream transition-colors hover:bg-ink/85"
            >
              Log in
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-ink/50">
            Didn&apos;t get it? Wait a minute, then change your number and try
            again.
          </p>
        </>
      )}
    </main>
  );
}
