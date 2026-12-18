"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/logo";
import { container } from "@/components/ui/layout";

const columns = [
  {
    title: "Book",
    links: [
      { href: "/services", label: "Quick fixes" },
      { href: "/quote", label: "Get a quote" },
      { href: "/materials", label: "Materials" },
    ],
  },
  {
    title: "Work with us",
    links: [
      { href: "/join", label: "Join as a fundi" },
      { href: "/partners", label: "Partner shops" },
    ],
  },
  {
    title: "Help",
    links: [
      { href: "/help", label: "FAQ" },
      { href: "/contact", label: "Contact us" },
    ],
  },
];

const linkClass =
  "inline-flex min-h-9 items-center text-sm text-white/80 transition-colors hover:text-white";

export function SiteFooter() {
  const pathname = usePathname();

  // The admin area has its own layout
  if (pathname.startsWith("/admin")) return null;

  return (
    <footer className="on-dark bg-ink text-white">
      <div className={`${container} grid grid-cols-2 gap-x-6 gap-y-10 pt-16 pb-12 md:grid-cols-[1.6fr_1fr_1fr_1fr]`}>
        <div className="col-span-2 md:col-span-1">
          <Link href="/" aria-label="KoFi home" className="rounded-lg">
            <Logo />
          </Link>
          <p className="mt-4 max-w-60 text-sm leading-relaxed text-white/70">
            Verified fundis, fair prices and safe payments for homes in Kigali.
          </p>
        </div>

        {columns.map((column) => (
          <nav key={column.title} aria-label={column.title}>
            <p className="text-xs font-medium tracking-[0.18em] text-white/60 uppercase">
              {column.title}
            </p>
            <ul className="mt-3">
              {column.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className={linkClass}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>

      <div className="border-t border-white/10">
        <div
          className={`${container} flex flex-wrap items-center justify-between gap-x-8 gap-y-1 py-5 pr-20 text-white/70 md:pr-24 xl:pr-8`}
        >
          <p className="text-sm">© 2026 KoFi · Kigali, Rwanda</p>
          <div className="flex gap-6">
            <Link href="/privacy" className={linkClass}>
              Privacy
            </Link>
            <Link href="/terms" className={linkClass}>
              Terms
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
