import { Suspense } from "react";
import Image from "next/image";
import { LoginForm } from "@/components/login-form";
import { Dots, Skeleton } from "@/components/ui/layout";
import { demoLoginOn } from "@/lib/demo";
import { getT } from "@/i18n/server";

/** Log in and create account share one look: a photo on the left, the form on the right */
export async function AuthPage({ signUp = false }: { signUp?: boolean }) {
  const t = await getT();
  return (
    <main className="relative isolate grid grid-cols-1 overflow-clip lg:min-h-[calc(100dvh-4.5rem)] lg:grid-cols-2">
      <div className="hidden lg:sticky lg:top-18 lg:block lg:h-[calc(100dvh-4.5rem)]">
        <div className="theme-photo group relative h-full overflow-hidden">
          <Image
            src={signUp ? "/images/painting.jpg" : "/images/other.jpg"}
            alt=""
            fill
            preload
            sizes="50vw"
            className="photo object-cover"
          />
          <span aria-hidden="true" className="absolute inset-0 bg-linear-to-t from-black/90 via-black/30 to-black/20" />
          <p className="absolute inset-x-0 bottom-0 max-w-lg p-12 font-heading text-3xl leading-[1.15] font-medium tracking-tight">
            {signUp ? t("Your home, in good hands.") : t("Good hands, fair prices, safe money.")}
          </p>
        </div>
      </div>
      <div className="relative isolate flex items-center px-5 py-16 sm:px-8 md:py-24">
        <Dots />
        <div className="mx-auto w-full max-w-md animate-rise">
          <Suspense fallback={<Skeleton className="h-96" />}>
            <LoginForm signUp={signUp} demo={demoLoginOn()} />
          </Suspense>
        </div>
      </div>
    </main>
  );
}
