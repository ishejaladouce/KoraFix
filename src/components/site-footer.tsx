"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const columns = [
  {
    title: "Book",
    links: [
      { href: "/services", label: "Quick fixes" },
      { href: "/quote", label: "Get a quote" },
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
      { href: "/contact", label: "Contact" },
    ],
  },
];

export function SiteFooter() {
  const pathname = usePathname();

  // The admin area has its own layout
  if (pathname.startsWith("/admin")) return null;

  return (
    <footer className="bg-ink text-cream">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 sm:px-8 md:grid-cols-4">
        <div>
          <Link href="/" className="font-serif text-xl tracking-tight">
            KoFi
          </Link>
          <p className="mt-3 max-w-xs text-sm text-cream/60">
            Trusted fundis for your home in Kigali.
          </p>
        </div>

        {columns.map((column) => (
          <div key={column.title}>
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-taupe">
              {column.title}
            </p>
            <ul className="mt-4 space-y-3">
              {column.links.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-cream/70 transition-colors hover:text-cream"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="border-t border-cream/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-5 py-6 text-xs text-cream/50 sm:flex-row sm:justify-between sm:px-8">
          <p>© 2026 KoFi. All rights reserved.</p>
          <p>Kigali, Rwanda</p>
        </div>
      </div>
    </footer>
  );
}