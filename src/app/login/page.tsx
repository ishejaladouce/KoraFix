import { Suspense } from "react";
import type { Metadata } from "next";
import { LoginForm } from "@/components/login-form";
import { Skeleton } from "@/components/ui/layout";

export const metadata: Metadata = {
  title: "Log in",
  description: "Log in or sign up to KoFi with your phone number.",
};

export default function LoginPage() {
  return (
    <main className="bg-cream px-5 py-14 md:py-24">
      <div className="mx-auto w-full max-w-md animate-rise">
        <Suspense fallback={<Skeleton className="h-96 bg-white" />}>
          <LoginForm />
        </Suspense>
      </div>
    </main>
  );
}
