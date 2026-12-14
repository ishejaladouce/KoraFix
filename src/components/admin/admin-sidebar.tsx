"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowLeft,
  CreditCard,
  HardHat,
  LayoutDashboard,
  Package,
  Store,
  TrendingUp,
  Wrench,
} from "lucide-react";

const items = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/analytics", label: "Analytics", icon: TrendingUp },
  { href: "/admin/jobs", label: "Jobs", icon: Wrench },
  { href: "/admin/fundis", label: "Fundis", icon: HardHat },
  { href: "/admin/orders", label: "Orders", icon: Package },
  { href: "/admin/payments", label: "Payments", icon: CreditCard },
  { href: "/admin/shops", label: "Shops", icon: Store },
];

export function AdminSidebar() {
  const pathname = usePathname();
  const isActive = (href: string) =>
    href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);

  return (
    <aside className="bg-ink text-cream lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-64 lg:shrink-0 lg:flex-col">
      <div className="px-5 py-5 lg:px-6 lg:py-8">
        <Link href="/admin" className="font-serif text-xl tracking-tight">
          KoFi
          <span className="ml-2 font-sans text-xs uppercase tracking-[0.2em] text-cream/50">
            Admin
          </span>
        </Link>
      </div>

      <nav className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-1 lg:flex-col lg:overflow-visible lg:pb-0">
        {items.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={`flex shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors ${
              isActive(href)
                ? "bg-cream/10 text-cream"
                : "text-cream/60 hover:bg-cream/5 hover:text-cream"
            }`}
          >
            <Icon size={18} strokeWidth={1.5} />
            {label}
          </Link>
        ))}
      </nav>

      <div className="hidden border-t border-cream/10 px-6 py-5 lg:block">
        <Link
          href="/"
          className="flex items-center gap-2 text-sm text-cream/60 transition-colors hover:text-cream"
        >
          <ArrowLeft size={16} strokeWidth={1.5} />
          Back to website
        </Link>
      </div>
    </aside>
  );
}