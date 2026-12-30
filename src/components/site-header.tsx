"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { CalendarCheck, ChevronDown, LayoutDashboard, LogOut, Menu, X } from "lucide-react";
import { Logo } from "@/components/logo";
import { LanguageSwitch, ThemeToggle } from "@/components/preferences-menu";
import { authClient } from "@/lib/auth-client";
import { formatPhone, hasRealName, initialsOf } from "@/lib/format";
import { HOME_FOR_ROLE, type Role } from "@/lib/roles";
import { usePath, useT } from "@/i18n/client";
import type { Key } from "@/i18n/en";

type NavLink = { href: string; label: Key };

/** What the website offers. Everyone sees these, so a link never jumps into someone's dashboard. */
const SITE_LINKS: NavLink[] = [
  { href: "/services", label: "Services" },
  { href: "/quote", label: "Get a quote" },
  { href: "/materials", label: "Materials" },
  { href: "/fundis", label: "Our fundis" },
];

// Each person first sees what they came for, then the website
const PUBLIC_LINKS: NavLink[] = [...SITE_LINKS, { href: "/join", label: "Join as a fundi" }];
const LINKS: Record<Role, NavLink[]> = {
  CUSTOMER: [...SITE_LINKS, { href: "/account", label: "My bookings" }],
  FUNDI: [
    { href: "/fundi", label: "My jobs" },
    { href: "/materials", label: "Materials" },
    { href: "/fundis", label: "Our fundis" },
    { href: "/help", label: "Help" },
  ],
  SHOP: [
    { href: "/shop", label: "My shop" },
    { href: "/materials", label: "Materials" },
    { href: "/help", label: "Help" },
  ],
  // Staff use the website like everyone; the admin area has its own button and sidebar
  ADMIN: [...SITE_LINKS, { href: "/help", label: "Help" }],
};

const DASHBOARD_LABEL: Record<Role, Key> = {
  CUSTOMER: "My bookings",
  FUNDI: "Fundi portal",
  SHOP: "Shop portal",
  ADMIN: "Admin dashboard",
};

export function SiteHeader() {
  const t = useT();
  const pathname = usePath();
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
  const links = user ? LINKS[role] : PUBLIC_LINKS;
  const dashboardLabel = t(DASHBOARD_LABEL[role] ?? "My account");
  const name = user?.name ?? "";
  const phone = formatPhone(
    (user as { phoneNumber?: string } | undefined)?.phoneNumber ?? "",
  );
  const firstName = hasRealName(name) ? name.trim().split(/\s+/)[0] : t("Account");
  // "/fundis" is not "/fundi"
  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  // Staff, fundis and shops can also book for their own home
  const menu = [
    { href: dashboardHref, label: dashboardLabel, icon: LayoutDashboard },
    ...(role === "CUSTOMER"
      ? []
      : [{ href: "/account", label: t("My bookings"), icon: CalendarCheck }]),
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
          aria-label={t("KoFi home")}
          className="flex rounded-lg"
        >
          <Logo />
        </Link>

        {/* Links on laptop */}
        <nav aria-label={t("Main")} className="hidden items-center xl:flex">
          {links.map((link) => {
            const active = isActive(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`rounded-full px-3.5 py-2 text-sm whitespace-nowrap transition-colors ${
                  active ? "bg-fg/12 text-fg" : "text-fg/75 hover:text-fg"
                }`}
              >
                {t(link.label)}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-1">
          <LanguageSwitch />
          <ThemeToggle />
          {role === "ADMIN" && user && (
            <Link
              href="/admin"
              className="mx-1 hidden min-h-9 items-center gap-1.5 rounded-full border border-fg/25 px-3.5 text-sm font-medium transition hover:border-fg sm:inline-flex"
            >
              <LayoutDashboard size={15} strokeWidth={1.5} aria-hidden="true" />
              {t("Admin")}
            </Link>
          )}
          {/* Account on laptop */}
          <div className="hidden xl:block">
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
                  <span className="text-sm">{firstName}</span>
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
                        {t("Log out")}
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
                  {t("Log in")}
                </Link>
                <Link
                  href="/signup"
                  className="inline-flex min-h-10 items-center rounded-full bg-fg px-5 text-sm font-medium whitespace-nowrap text-bg transition hover:bg-fg/85"
                >
                  {t("Sign up")}
                </Link>
              </span>
            )}
          </div>

          {/* Menu button on phone */}
          <button
            type="button"
            onClick={() => setOpen(!open)}
            aria-label={open ? t("Close menu") : t("Open menu")}
            aria-expanded={open}
            className="-mr-2.5 flex h-11 w-11 items-center justify-center rounded-full xl:hidden"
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
          aria-label={t("Mobile")}
          className="flex h-[calc(100dvh-4.5rem)] animate-pop flex-col overflow-y-auto border-t border-fg/10 bg-bg px-5 pt-4 pb-8 sm:px-8 xl:hidden"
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
              {t(link.label)}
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
                {menu.filter((item) => !links.some((link) => link.href === item.href)).map(({ href, label, icon: Icon }) => (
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
                {t("Log out")}
              </button>
            </div>
          ) : (
            <div className="mt-8 grid gap-3">
              <Link
                href="/signup"
                onClick={() => setOpen(false)}
                className="rounded-full bg-fg py-3.5 text-center font-medium text-bg"
              >
                {t("Create an account")}
              </Link>
              <Link
                href="/login"
                onClick={() => setOpen(false)}
                className="rounded-full border border-fg/25 py-3.5 text-center font-medium"
              >
                {t("Log in")}
              </Link>
            </div>
          )}
          <div className="mt-8 flex items-center justify-between border-t border-fg/10 pt-4">
            <span className="text-sm text-fg/70">{t("Language")}</span>
            <LanguageSwitch className="-mr-2 text-sm" />
          </div>
        </nav>
      )}
    </header>
  );
}