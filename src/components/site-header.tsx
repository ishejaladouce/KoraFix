"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, LayoutDashboard, LogOut, Menu, X } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { HOME_FOR_ROLE, type Role } from "@/lib/roles";

const links = [
  { href: "/", label: "Home" },
  { href: "/services", label: "Services" },
  { href: "/quote", label: "Get a quote" },
  { href: "/materials", label: "Materials" },
  { href: "/join", label: "Join as a fundi" },
];

const DASHBOARD_LABEL: Record<Role, string> = {
  CUSTOMER: "My bookings",
  FUNDI: "Fundi portal",
  SHOP: "Shop portal",
  ADMIN: "Admin dashboard",
};

// "Isheja Ladouce" -> "IL", "+250788123456" -> "K"
function initialsOf(name: string) {
  if (name.startsWith("+")) return "K";
  const parts = name.trim().split(/\s+/);
  return (parts[0][0] + (parts[1]?.[0] ?? "")).toUpperCase();
}

function firstNameOf(name: string) {
  return name.startsWith("+") ? "Account" : name.trim().split(/\s+/)[0];
}

export function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const { data: session, isPending } = authClient.useSession();

  // Close the account menu on outside click or Esc
  useEffect(() => {
    if (!menuOpen) return;
    function onClick(event: MouseEvent) {
      if (!menuRef.current?.contains(event.target as Node)) setMenuOpen(false);
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setMenuOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  // The admin area has its own sidebar
  if (pathname.startsWith("/admin")) return null;

  const user = session?.user;
  const role = (user?.role ?? "CUSTOMER") as Role;
  const dashboardHref = HOME_FOR_ROLE[role] ?? "/account";
  const dashboardLabel = DASHBOARD_LABEL[role] ?? "My account";
  const name = user?.name ?? "";
  const phone = (user as { phoneNumber?: string } | undefined)?.phoneNumber;

  function isActive(href: string) {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  }

  async function logOut() {
    await authClient.signOut();
    setMenuOpen(false);
    setOpen(false);
    router.push("/");
    router.refresh();
  }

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
        <nav aria-label="Main" className="hidden items-center gap-8 md:flex">
          {links.map((link) => {
            const active = isActive(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`relative text-sm transition-colors ${
                  active
                    ? "text-cream after:absolute after:-bottom-2 after:left-1/2 after:h-1 after:w-1 after:-translate-x-1/2 after:rounded-full after:bg-cream"
                    : "text-cream/60 hover:text-cream"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Account on laptop */}
        <div className="hidden md:block">
          {isPending ? (
            <span className="block h-8 w-24" aria-hidden="true" />
          ) : user ? (
            <div ref={menuRef} className="relative">
              <button
                type="button"
                onClick={() => setMenuOpen(!menuOpen)}
                aria-haspopup="menu"
                aria-expanded={menuOpen}
                className="flex items-center gap-2 rounded-full py-1 pr-2 pl-1 transition-colors hover:bg-cream/10"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-cream text-xs font-medium text-ink">
                  {initialsOf(name)}
                </span>
                <span className="text-sm">{firstNameOf(name)}</span>
                <ChevronDown
                  size={16}
                  strokeWidth={1.5}
                  className={`transition-transform ${menuOpen ? "rotate-180" : ""}`}
                  aria-hidden="true"
                />
              </button>

              {menuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-3 w-64 overflow-hidden rounded-2xl border border-ink/10 bg-white text-ink shadow-xl"
                >
                  <div className="border-b border-ink/10 px-4 py-3.5">
                    <p className="truncate text-sm font-medium">{name}</p>
                    {phone && <p className="mt-0.5 text-sm text-ink/60">{phone}</p>}
                  </div>
                  <div className="p-1.5">
                    <Link
                      role="menuitem"
                      href={dashboardHref}
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors hover:bg-beige"
                    >
                      <LayoutDashboard size={16} strokeWidth={1.5} aria-hidden="true" />
                      {dashboardLabel}
                    </Link>
                    <button
                      role="menuitem"
                      type="button"
                      onClick={logOut}
                      className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors hover:bg-beige"
                    >
                      <LogOut size={16} strokeWidth={1.5} aria-hidden="true" />
                      Log out
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <Link
              href="/login"
              className="rounded-full border border-cream/30 px-4 py-1.5 text-sm transition-colors hover:bg-cream hover:text-ink"
            >
              Log in
            </Link>
          )}
        </div>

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
        <nav
          aria-label="Mobile"
          className="flex flex-col border-t border-cream/10 px-5 pt-2 pb-6 sm:px-8 md:hidden"
        >
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              aria-current={isActive(link.href) ? "page" : undefined}
              className={`py-3 ${
                isActive(link.href) ? "font-medium text-cream" : "text-cream/70"
              }`}
            >
              {link.label}
            </Link>
          ))}

          {user ? (
            <div className="mt-4 border-t border-cream/10 pt-4">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-cream text-sm font-medium text-ink">
                  {initialsOf(name)}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{name}</p>
                  {phone && <p className="text-sm text-cream/60">{phone}</p>}
                </div>
              </div>
              <Link
                href={dashboardHref}
                onClick={() => setOpen(false)}
                className="mt-4 flex items-center gap-3 py-3 text-cream/90"
              >
                <LayoutDashboard size={18} strokeWidth={1.5} aria-hidden="true" />
                {dashboardLabel}
              </Link>
              <button
                type="button"
                onClick={logOut}
                className="flex w-full items-center gap-3 py-3 text-cream/90"
              >
                <LogOut size={18} strokeWidth={1.5} aria-hidden="true" />
                Log out
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              onClick={() => setOpen(false)}
              className="mt-3 rounded-full border border-cream/30 py-3 text-center"
            >
              Log in
            </Link>
          )}
        </nav>
      )}
    </header>
  );
}