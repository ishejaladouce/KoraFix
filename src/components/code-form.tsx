"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { FormError } from "@/components/ui/form";

/** Fundis and drivers type the customer's 4-digit code here */
export function CodeForm({
  id,
  label,
  button,
  pending,
  error,
  onSubmit,
}: {
  id: string;
  label: string;
  button: string;
  pending: boolean;
  error: string | null;
  onSubmit: (code: string) => void;
}) {
  const [code, setCode] = useState("");
  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit(code);
      }}
      className="grid gap-3 rounded-2xl bg-beige p-5"
    >
      <label htmlFor={id} className="font-medium">
        {label}
      </label>
      <div className="flex flex-wrap gap-2">
        <input
          id={id}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          maxLength={4}
          placeholder="0000"
          value={code}
          onChange={(event) => setCode(event.target.value.replace(/\D/g, ""))}
          className="min-h-12 w-36 rounded-2xl border border-ink/15 bg-white px-4 text-center font-heading text-xl font-semibold tracking-[0.3em] placeholder:text-ink/30 focus:border-ink focus:ring-4 focus:ring-white"
        />
        <Button type="submit" pending={pending} disabled={code.length !== 4}>
          {button}
        </Button>
      </div>
      {error && (
        <div className="[&_p]:bg-white">
          <FormError>{error}</FormError>
        </div>
      )}
    </form>
  );
}
