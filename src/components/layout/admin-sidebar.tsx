"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import {
  BarChart3,
  Building2,
  FileText,
  Film,
  LayoutDashboard,
  LayoutGrid,
  ShieldCheck,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";

const NAV = [
  { label: "Admin Dashboard", href: "/admin", icon: LayoutDashboard, exact: true },
  { label: "Organizations", href: "/admin/organizations", icon: Building2 },
  { label: "Users", href: "/admin/users", icon: Users },
  { label: "Collections", href: "/admin/collections", icon: LayoutGrid },
  { label: "Videos", href: "/admin/videos", icon: Film },
  { label: "Requests", href: "/admin/requests", icon: FileText },
  { label: "Analytics", href: "/admin/analytics", icon: BarChart3 },
];

export function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-border bg-[var(--color-surface)]/40 px-3 py-5 md:flex">
      <Link href="/admin" className="mb-2 flex items-center gap-2.5 px-2">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-b from-[#2e86ab] to-[#1a3c5e] shadow-md">
          <ShieldCheck className="h-5 w-5 text-white" />
        </div>
        <span className="text-lg font-bold tracking-tight">
          Locara <span className="text-[var(--color-accent-blue)]">Atlas</span>
        </span>
      </Link>
      <span className="mb-6 ml-12 -mt-1 w-fit rounded-full bg-[var(--color-warning)]/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[var(--color-warning)]">
        Admin
      </span>

      <nav className="flex flex-col gap-1">
        {NAV.map((item) => {
          const active = item.exact
            ? pathname === item.href
            : pathname === item.href || pathname.startsWith(item.href + "/");
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "text-text-primary"
                  : "text-text-secondary hover:bg-[var(--color-surface)] hover:text-text-primary"
              )}
            >
              {active && (
                <motion.span
                  layoutId="admin-sidebar-active"
                  className="absolute inset-0 rounded-lg border border-[var(--color-accent-blue)]/30 bg-[var(--color-accent-blue)]/12"
                  transition={{ type: "spring", stiffness: 380, damping: 32 }}
                />
              )}
              <Icon className="relative z-10 h-[18px] w-[18px]" />
              <span className="relative z-10">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <Link
        href="/dashboard"
        className="mt-auto rounded-lg border border-border px-3 py-2 text-center text-xs text-text-secondary transition-colors hover:text-text-primary"
      >
        View client portal →
      </Link>
    </aside>
  );
}
