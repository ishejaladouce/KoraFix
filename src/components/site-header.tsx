"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { CalendarCheck, ChevronDown, LayoutDashboard, LogOut, Menu, X } from "lucide-react";
import { Logo } from "@/components/logo";
import { authClient } from "@/lib/auth-client";
import { formatPhone, hasRealName, initialsOf } from "@/lib/format";
import { HOME_FOR_ROLE, type Role } from "@/lib/roles";

const links = [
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
    <header className="on-dark sticky top-0 z-50 bg-ink text-white">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
        <Link
          href="/"
          onClick={() => setOpen(false)}
          aria-label="KoFi home"
          className="flex rounded-lg"
        >
          <Logo />
        </Link>

        {/* Links on laptop */}
        <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
          {links.map((link) => {
            const active = isActive(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`rounded-full px-4 py-2 text-sm transition-colors ${
                  active ? "bg-white/12 text-white" : "text-white/75 hover:text-white"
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
                aria-expanded={menuOpen}
                className="flex items-center gap-2 rounded-full py-1 pr-2 pl-1 transition-colors hover:bg-white/10"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-beige text-xs font-medium text-ink">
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
                  className="absolute right-0 mt-3 w-64 animate-pop overflow-hidden rounded-2xl border border-ink/10 bg-white text-ink shadow-xl"
                >
                  <div className="border-b border-ink/10 px-4 py-3.5">
                    <p className="truncate text-sm font-medium">{hasRealName(name) ? name : phone}</p>
                    {phone && hasRealName(name) && <p className="mt-0.5 text-sm text-ink/65">{phone}</p>}
                  </div>
                  <div className="p-1.5">
                    {menu.map(({ href, label, icon: Icon }) => (
                      <Link
                        key={href}
                        href={href}
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors hover:bg-beige"
                      >
                        <Icon size={16} strokeWidth={1.5} aria-hidden="true" />
                        {label}
                      </Link>
                    ))}
                    <button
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
              className="inline-flex min-h-10 items-center rounded-full bg-white px-5 text-sm font-medium text-ink transition-colors hover:bg-beige"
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
          className="-mr-2.5 flex h-11 w-11 items-center justify-center rounded-full md:hidden"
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
          className="flex max-h-[calc(100dvh-4rem)] animate-pop flex-col overflow-y-auto border-t border-white/10 px-5 pt-2 pb-6 sm:px-8 md:hidden"
        >
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              aria-current={isActive(link.href) ? "page" : undefined}
              className={`py-3 ${
                isActive(link.href) ? "font-medium text-white" : "text-white/80"
              }`}
            >
              {link.label}
            </Link>
          ))}

          {user ? (
            <div className="mt-4 border-t border-white/10 pt-4">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-beige text-sm font-medium text-ink">
                  {initialsOf(name)}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{hasRealName(name) ? name : phone}</p>
                  {phone && hasRealName(name) && <p className="text-sm text-white/70">{phone}</p>}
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
                className="flex w-full items-center gap-3 py-3 text-white"
              >
                <LogOut size={18} strokeWidth={1.5} aria-hidden="true" />
                Log out
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              onClick={() => setOpen(false)}
              className="mt-3 rounded-full bg-white py-3 text-center font-medium text-ink"
            >
              Log in
            </Link>
          )}
        </nav>
      )}
    </header>
  );
}