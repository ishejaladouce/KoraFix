"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X } from "lucide-react";

const links = [
  { href: "/", label: "Home" },
  { href: "/services", label: "Services" },
  { href: "/quote", label: "Get a quote" },
  { href: "/materials", label: "Materials" },
  { href: "/join", label: "Join as a fundi" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  // The admin area has its own sidebar
  if (pathname.startsWith("/admin")) return null;

  return (
    <header className="sticky top-0 z-50 bg-ink text-cream">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-5 sm:px-8">
        <Link
          href="/"
          onClick={() => setOpen(false)}
          className="font-serif text-xl tracking-tight"
        >
          KoFi
        </Link>

        {/* Links on laptop */}
        <nav className="hidden items-center gap-8 md:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`text-sm transition-colors ${
                pathname === link.href
                  ? "text-taupe"
                  : "text-cream/70 hover:text-cream"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <Link
          href="/login"
          className="hidden rounded-full border border-cream/30 px-4 py-1.5 text-sm transition-colors hover:bg-cream hover:text-ink md:block"
        >
          Log in
        </Link>

        {/* Menu button on phone */}
        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          className="md:hidden"
        >
          {open ? (
            <X size={22} strokeWidth={1.5} />
          ) : (
            <Menu size={22} strokeWidth={1.5} />
          )}
        </button>
      </div>

      {/* Links on phone */}
      {open && (
        <nav className="flex flex-col border-t border-cream/10 px-5 pb-6 pt-2 sm:px-8 md:hidden">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className={`py-3 ${
                pathname === link.href ? "text-taupe" : "text-cream/80"
              }`}
            >
              {link.label}
            </Link>
          ))}
          <Link
            href="/login"
            onClick={() => setOpen(false)}
            className="mt-3 rounded-full border border-cream/30 py-3 text-center"
          >
            Log in
          </Link>
        </nav>
      )}
    </header>
  );
}