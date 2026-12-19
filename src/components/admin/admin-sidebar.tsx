"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import {
  ArrowLeft,
  CreditCard,
  Hammer,
  HardHat,
  LayoutDashboard,
  LogOut,
  Package,
  Store,
  TrendingUp,
  Users,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { Logo } from "@/components/logo";
import { LanguageSwitch, ThemeToggle } from "@/components/preferences-menu";
import { authClient } from "@/lib/auth-client";
import { usePath, useT } from "@/i18n/client";
import type { Key } from "@/i18n/en";

const items: { href: string; label: Key; icon: LucideIcon }[] = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/jobs", label: "Jobs", icon: Wrench },
  { href: "/admin/orders", label: "Orders", icon: Package },
  { href: "/admin/payments", label: "Payments", icon: CreditCard },
  { href: "/admin/services", label: "Services", icon: Hammer },
  { href: "/admin/fundis", label: "Fundis", icon: HardHat },
  { href: "/admin/shops", label: "Shops", icon: Store },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/analytics", label: "Analytics", icon: TrendingUp },
];

const quiet =
  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-fg/75 transition-colors hover:bg-fg/6 hover:text-fg";

export function AdminSidebar() {
  const t = useT();
  const pathname = usePath();
  const router = useRouter();
  const navRef = useRef<HTMLElement>(null);

  // On phones the menu scrolls sideways: keep the current page in view
  useEffect(() => {
    const nav = navRef.current;
    const current = nav?.querySelector<HTMLElement>("[aria-current]");
    if (nav && current) nav.scrollTo({ left: current.offsetLeft - nav.clientWidth / 2 + current.offsetWidth / 2 });
  }, [pathname]);

  const isActive = (href: string) =>
    href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);

  async function logOut() {
    await authClient.signOut();
    router.push("/");
    router.refresh();
  }

  return (
    <aside className="theme-dark sticky top-0 z-40 border-b border-fg/10 bg-bg/90 backdrop-blur-xl lg:border-r lg:border-b-0 lg:flex lg:h-dvh lg:w-64 lg:shrink-0 lg:flex-col">
      <div className="flex items-center justify-between px-5 pt-4 pb-3 lg:px-6 lg:pt-8 lg:pb-8">
        <Link href="/admin" aria-label={t("KoFi admin")} className="flex rounded-lg">
          <Logo note={t("Admin")} />
        </Link>
        <div className="flex items-center lg:hidden">
          <LanguageSwitch />
          <ThemeToggle />
          <Link href="/" aria-label={t("Back to website")} className="flex h-11 w-9 items-center justify-center rounded-full">
            <ArrowLeft size={18} strokeWidth={1.75} aria-hidden="true" />
          </Link>
          <button
            type="button"
            onClick={logOut}
            aria-label={t("Log out")}
            className="-mr-2 flex h-11 w-9 items-center justify-center rounded-full"
          >
            <LogOut size={18} strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>
      </div>

      <nav
        ref={navRef}
        aria-label={t("Admin")}
        className="relative flex gap-1 overflow-x-auto px-3 pb-3 [scrollbar-width:none] lg:flex-1 lg:flex-col lg:overflow-visible lg:pb-0"
      >
        {items.map(({ href, label, icon: Icon }) => {
          const active = isActive(href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`flex shrink-0 items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm transition-colors lg:gap-3 ${
                active ? "bg-fg font-medium text-bg" : "text-fg/75 hover:bg-fg/6 hover:text-fg"
              }`}
            >
              <Icon size={18} strokeWidth={1.75} aria-hidden="true" />
              {t(label)}
            </Link>
          );
        })}
      </nav>

      <div className="hidden border-t border-fg/10 p-3 lg:block">
        <div className="flex items-center justify-between pl-1">
          <LanguageSwitch />
          <ThemeToggle />
        </div>
        <Link href="/" className={quiet}>
          <ArrowLeft size={18} strokeWidth={1.75} aria-hidden="true" />
          {t("Back to website")}
        </Link>
        <button type="button" onClick={logOut} className={`${quiet} w-full`}>
          <LogOut size={18} strokeWidth={1.75} aria-hidden="true" />
          {t("Log out")}
        </button>
      </div>
    </aside>
  );
}
