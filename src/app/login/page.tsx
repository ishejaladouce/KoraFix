import { Suspense } from "react";
import type { Metadata } from "next";
import { LoginForm } from "@/components/login-form";

export const metadata: Metadata = {
  title: "Log in",
};

export default function LoginPage() {
  return (
    <main className="mx-auto w-full max-w-md px-6 py-16 md:py-24">
      <Suspense
        fallback={<div className="h-96 animate-pulse rounded-3xl bg-beige" />}
      >
        <LoginForm />
      </Suspense>
    </main>
  );
}