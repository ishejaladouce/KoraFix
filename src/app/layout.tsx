import { Suspense } from "react";
import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Analytics } from "@vercel/analytics/next";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Toaster } from "@/components/toast";
import { WhatsAppButton } from "@/components/whatsapp-button";
import { SITE_URL } from "@/lib/contact";
import "./globals.css";

// Kept in the project, so the design never depends on another server
const inter = localFont({
  src: "./fonts/inter.woff2",
  weight: "100 900",
  variable: "--font-inter",
  display: "swap",
});

const outfit = localFont({
  src: "./fonts/outfit.woff2",
  weight: "100 900",
  variable: "--font-outfit",
  display: "swap",
});

const title = "KoFi — Trusted fundis in Kigali";
const description =
  "Book a verified fundi in Kigali at a fixed price. Your money is held safely until the job is done.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: title, template: "%s — KoFi" },
  description,
  openGraph: { title, description, siteName: "KoFi", locale: "en_RW", type: "website" },
  twitter: { card: "summary_large_image", title, description },
};

export const viewport: Viewport = { themeColor: "#111111" };

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${inter.variable} ${outfit.variable}`}>
      <body className="flex min-h-screen flex-col bg-white font-sans text-ink antialiased">
        <a
          href="#content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:rounded-full focus:bg-white focus:px-5 focus:py-3 focus:text-sm focus:font-medium"
        >
          Skip to content
        </a>
        <Suspense fallback={<div className="h-16 bg-ink" />}>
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
        <Analytics />
      </body>
    </html>
  );
}
