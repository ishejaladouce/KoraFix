"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { Logo } from "@/components/logo";
import { container } from "@/components/ui/layout";
import { CITY, EMAIL, HOURS, PHONE, PHONE_LINK, SOCIALS } from "@/lib/contact";

const columns = [
  {
    title: "Book",
    links: [
      { href: "/services", label: "Services" },
      { href: "/quote", label: "Get a quote" },
      { href: "/materials", label: "Materials" },
      { href: "/fundis", label: "Our fundis" },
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
      { href: "/signup", label: "Create an account" },
      { href: "/help", label: "FAQ" },
      { href: "/contact", label: "Contact us" },
    ],
  },
];

const socialPaths = {
  Instagram: (
    <g fill="none" stroke="currentColor" strokeWidth="1.6">
      <rect x="4" y="4" width="16" height="16" rx="4.5" />
      <circle cx="12" cy="12" r="3.7" />
      <circle cx="16.6" cy="7.4" r="0.6" fill="currentColor" />
    </g>
  ),
  Facebook: (
    <path
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinejoin="round"
      d="M15.5 4h-2A3.5 3.5 0 0 0 10 7.500V10H7.500v3.200H10V20h3.300v-6.800h2.500l.6-3.200h-3.100V8a1 1 0 0 1 1-1h1.200z"
    />
  ),
  X: <path fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" d="m5 5 14 14M19 5 5 19" />,
};

const linkClass =
  "inline-flex min-h-10 items-center text-fg/75 underline-offset-4 transition-colors hover:text-fg hover:underline";
const label = "text-xs font-medium tracking-[0.22em] text-muted uppercase";

export function SiteFooter() {
  const pathname = usePathname();

  // The admin area has its own layout
  if (pathname.startsWith("/admin")) return null;

  return (
    <footer className="theme-dark border-t border-fg/10">
      <div className={`${container} grid grid-cols-2 gap-x-6 gap-y-12 pt-20 pb-16 lg:grid-cols-[1.7fr_1fr_1fr_1fr_1.4fr]`}>
        <div className="col-span-2 lg:col-span-1">
          <Link href="/" aria-label="KoFi home" className="inline-flex rounded-lg">
            <Logo />
          </Link>
          <p className="mt-5 max-w-64 leading-relaxed text-fg/70">
            Verified fundis, fair prices and safe payments for homes in Kigali.
          </p>
          <ul className="mt-7 flex gap-2.5" aria-label="Social media">
            {SOCIALS.map(({ name, href }) => {
              const icon = (
                <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
                  {socialPaths[name]}
                </svg>
              );
              return (
                <li key={name}>
                  {href ? (
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`KoFi on ${name}`}
                      className="flex h-11 w-11 items-center justify-center rounded-full border border-fg/20 transition hover:bg-fg hover:text-bg"
                    >
                      {icon}
                    </a>
                  ) : (
                    <span
                      title={`${name}: coming soon`}
                      className="flex h-11 w-11 items-center justify-center rounded-full border border-fg/12 text-fg/45"
                    >
                      {icon}
                      <span className="sr-only">{`${name}, coming soon`}</span>
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        </div>

        {columns.map((column) => (
          <nav key={column.title} aria-label={column.title}>
            <p className={label}>{column.title}</p>
            <ul className="mt-4">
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

        <div className="col-span-2 sm:col-span-1">
          <p className={label}>Contact</p>
          <ul className="mt-4">
            {PHONE_LINK && (
              <li>
                <a href={PHONE_LINK} className={linkClass}>
                  {PHONE}
                </a>
              </li>
            )}
            <li>
              <a href={`mailto:${EMAIL}`} className={`${linkClass} gap-1.5`}>
                {EMAIL}
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </li>
            <li className="flex min-h-10 items-center text-fg/75">{CITY}</li>
            <li className="flex min-h-10 items-center text-fg/75">{HOURS}</li>
          </ul>
        </div>
      </div>

      {/* The name, very large, like the end of a film */}
      <div aria-hidden="true" className="overflow-hidden border-t border-fg/10">
        <p className="-mb-[0.24em] bg-linear-to-b from-fg/22 to-fg/2 bg-clip-text text-center font-heading text-[34vw] leading-[0.95] font-semibold tracking-tighter text-transparent select-none lg:text-[24vw]">
          KoFi
        </p>
      </div>

      <div className="border-t border-fg/10">
        <div className={`${container} flex flex-wrap items-center justify-between gap-x-8 gap-y-1 py-5 text-sm text-fg/70`}>
          <p>© 2026 KoFi. Made in Kigali.</p>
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
