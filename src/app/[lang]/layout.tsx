import { Suspense } from "react";
import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Analytics } from "@vercel/analytics/next";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Toaster } from "@/components/toast";
import { WhatsAppButton } from "@/components/whatsapp-button";
import { PreferencesScript } from "@/components/preferences-script";
import { SITE_URL } from "@/lib/contact";
import "../globals.css";
import { TextProvider } from "@/i18n/client";
import { LANGUAGES } from "@/i18n/languages";
import { getT } from "@/i18n/server";

// Kept in the project, so the design never depends on another server
const inter = localFont({
  src: "../fonts/inter.woff2",
  weight: "100 900",
  variable: "--font-inter",
  display: "swap",
});

const outfit = localFont({
  src: "../fonts/outfit.woff2",
  weight: "100 900",
  variable: "--font-outfit",
  display: "swap",
});

// The three versions of every page, prepared when the website is built
export const generateStaticParams = () => LANGUAGES.map(({ code }) => ({ lang: code }));

const LOCALE = { en: "en_RW", rw: "rw_RW", fr: "fr_RW" };

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  const title = t("KoFi — Trusted fundis in Kigali");
  const description = t("Book a verified fundi in Kigali at a fixed price. Your money is held safely until the job is done.");
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: title, template: "%s — KoFi" },
    description,
    openGraph: { title, description, siteName: "KoFi", locale: LOCALE[t.language], type: "website" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export const viewport: Viewport = { themeColor: "#0a0a0a" };

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const t = await getT();
  return (
    <html
      lang={t.language}
      data-scroll-behavior="smooth"
      className={`${inter.variable} ${outfit.variable}`}
      suppressHydrationWarning // light mode is switched on before React starts
    >
      <head>
        <PreferencesScript />
      </head>
      <body className="flex min-h-screen flex-col theme-dark font-sans antialiased">
        <a
          href="#content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:rounded-full focus:bg-fg focus:px-5 focus:text-bg focus:py-3 focus:text-sm focus:font-medium"
        >
          {t("Skip to content")}
        </a>
        <TextProvider language={t.language}>
          <Suspense fallback={<div className="h-18 border-b border-fg/10" />}>
            <SiteHeader />
          </Suspense>
          <div id="content" className="flex-1">
            {children}
          </div>
          <Suspense>
            <SiteFooter />
            <WhatsAppButton />
          </Suspense>
          <Toaster />
        </TextProvider>
        <div aria-hidden="true" className="grain" />
        <Analytics />
      </body>
    </html>
  );
}
