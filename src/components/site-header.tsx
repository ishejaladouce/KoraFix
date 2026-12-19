"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { CalendarCheck, ChevronDown, LayoutDashboard, LogOut, Menu, X } from "lucide-react";
import { Logo } from "@/components/logo";
import { PreferencesMenu } from "@/components/preferences-menu";
import { authClient } from "@/lib/auth-client";
import { formatPhone, hasRealName, initialsOf } from "@/lib/format";
import { HOME_FOR_ROLE, type Role } from "@/lib/roles";

const links = [
  { href: "/services", label: "Services" },
  { href: "/quote", label: "Get a quote" },
  { href: "/materials", label: "Materials" },
  { href: "/fundis", label: "Our fundis" },
  { href: "/join", label: "Join as a fundi" },
];

const DASHBOARD_LABEL: Record<Role, string> = {
  CUSTOMER: "My bookings",
  FUNDI: "Fundi portal",
  SHOP: "Shop portal",
  ADMIN: "Admin dashboard",
};

const firstNameOf = (name: string) =>
  hasRealName(name) ? name.trim().split(/\s+/)[0] : "Account";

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
      if (event.key !== "Escape") return;
      setMenuOpen(false);
      menuRef.current?.querySelector("button")?.focus();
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
  const phone = formatPhone(
    (user as { phoneNumber?: string } | undefined)?.phoneNumber ?? "",
  );
  const isActive = (href: string) => pathname.startsWith(href);

  // Staff, fundis and shops can also book for their own home
  const menu = [
    { href: dashboardHref, label: dashboardLabel, icon: LayoutDashboard },
    ...(role === "CUSTOMER"
      ? []
      : [{ href: "/account", label: "My bookings", icon: CalendarCheck }]),
  ];

  async function logOut() {
    await authClient.signOut();
    setMenuOpen(false);
    setOpen(false);
    router.push("/");
    router.refresh();
  }

  return (
    <header className="theme-dark sticky top-0 z-50 border-b border-fg/10 bg-bg/95 backdrop-blur-xl">
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-5 sm:px-8">
        <Link
          href="/"
          onClick={() => setOpen(false)}
          aria-label="KoFi home"
          className="flex rounded-lg"
        >
          <Logo />
        </Link>

        {/* Links on laptop */}
        <nav aria-label="Main" className="hidden items-center lg:flex">
          {links.map((link) => {
            const active = isActive(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`rounded-full px-3 py-2 text-sm whitespace-nowrap xl:px-4 transition-colors ${
                  active ? "bg-fg/12 text-fg" : "text-fg/75 hover:text-fg"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-1">
          <PreferencesMenu />
          {/* Account on laptop */}
          <div className="hidden lg:block">
            {isPending ? (
              <span className="block h-8 w-24" aria-hidden="true" />
            ) : user ? (
              <div ref={menuRef} className="relative">
                <button
                  type="button"
                  onClick={() => setMenuOpen(!menuOpen)}
                  aria-expanded={menuOpen}
                  className="flex items-center gap-2 rounded-full py-1 pr-2 pl-1 transition-colors hover:bg-fg/10"
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-fg text-xs font-medium text-bg">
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
                    className="absolute right-0 mt-3 w-64 animate-pop overflow-hidden rounded-2xl border border-fg/15 bg-surface shadow-lift"
                  >
                    <div className="border-b border-fg/10 px-4 py-3.5">
                      <p className="truncate text-sm font-medium">{hasRealName(name) ? name : phone}</p>
                      {phone && hasRealName(name) && <p className="mt-0.5 text-sm text-fg/65">{phone}</p>}
                    </div>
                    <div className="p-1.5">
                      {menu.map(({ href, label, icon: Icon }) => (
                        <Link
                          key={href}
                          href={href}
                          onClick={() => setMenuOpen(false)}
                          className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors hover:bg-soft"
                        >
                          <Icon size={16} strokeWidth={1.5} aria-hidden="true" />
                          {label}
                        </Link>
                      ))}
                      <button
                        type="button"
                        onClick={logOut}
                        className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors hover:bg-soft"
                      >
                        <LogOut size={16} strokeWidth={1.5} aria-hidden="true" />
                        Log out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <span className="flex items-center gap-1">
                <Link
                  href="/login"
                  className="inline-flex min-h-10 items-center rounded-full px-3 text-sm whitespace-nowrap text-fg/80 transition hover:text-fg"
                >
                  Log in
                </Link>
                <Link
                  href="/signup"
                  className="inline-flex min-h-10 items-center rounded-full bg-fg px-5 text-sm font-medium whitespace-nowrap text-bg transition hover:bg-fg/85"
                >
                  Sign up
                </Link>
              </span>
            )}
          </div>

          {/* Menu button on phone */}
          <button
            type="button"
            onClick={() => setOpen(!open)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            className="-mr-2.5 flex h-11 w-11 items-center justify-center rounded-full lg:hidden"
          >
            {open ? (
              <X size={22} strokeWidth={1.5} />
            ) : (
              <Menu size={22} strokeWidth={1.5} />
            )}
          </button>
        </div>
      </div>

      {/* Links on phone */}
      {open && (
        <nav
          aria-label="Mobile"
          className="flex h-[calc(100dvh-4.5rem)] animate-pop flex-col overflow-y-auto border-t border-fg/10 bg-bg px-5 pt-4 pb-8 sm:px-8 lg:hidden"
        >
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              aria-current={isActive(link.href) ? "page" : undefined}
              className={`border-b border-fg/10 py-4 font-heading text-2xl tracking-tight ${
                isActive(link.href) ? "text-fg" : "text-fg/75"
              }`}
            >
              {link.label}
            </Link>
          ))}

          {user ? (
            <div className="mt-6 pt-2">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-fg text-sm font-medium text-bg">
                  {initialsOf(name)}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{hasRealName(name) ? name : phone}</p>
                  {phone && hasRealName(name) && <p className="text-sm text-fg/70">{phone}</p>}
                </div>
              </div>
              <div className="mt-3">
                {menu.map(({ href, label, icon: Icon }) => (
                  <Link
                    key={href}
                    href={href}
                    onClick={() => setOpen(false)}
                    className="flex items-center gap-3 py-3"
                  >
                    <Icon size={18} strokeWidth={1.5} aria-hidden="true" />
                    {label}
                  </Link>
                ))}
              </div>
              <button
                type="button"
                onClick={logOut}
                className="flex w-full items-center gap-3 py-3"
              >
                <LogOut size={18} strokeWidth={1.5} aria-hidden="true" />
                Log out
              </button>
            </div>
          ) : (
            <div className="mt-8 grid gap-3">
              <Link
                href="/signup"
                onClick={() => setOpen(false)}
                className="rounded-full bg-fg py-3.5 text-center font-medium text-bg"
              >
                Create an account
              </Link>
              <Link
                href="/login"
                onClick={() => setOpen(false)}
                className="rounded-full border border-fg/25 py-3.5 text-center font-medium"
              >
                Log in
              </Link>
            </div>
          )}
        </nav>
      )}
    </header>
  );
}