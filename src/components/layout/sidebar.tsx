"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import {
  BarChart3,
  FileText,
  LayoutGrid,
  Search,
  Settings,
  ShieldCheck,
} from "lucide-react";
import { cn } from "@/lib/utils";

const NAV = [
  { label: "Dashboard", href: "/dashboard", icon: BarChart3 },
  { label: "Collections", href: "/collections", icon: LayoutGrid },
  { label: "Dataset Explorer", href: "/explorer", icon: Search },
  { label: "Dataset Requests", href: "/requests", icon: FileText },
  { label: "Settings", href: "/settings", icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-border bg-[var(--color-surface)]/40 px-3 py-5 md:flex">
      <Link href="/dashboard" className="mb-8 flex items-center gap-2.5 px-2">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-b from-[#2e86ab] to-[#1a3c5e] shadow-md">
          <ShieldCheck className="h-5 w-5 text-white" />
        </div>
        <span className="text-lg font-bold tracking-tight">
          Locara <span className="text-[var(--color-accent-blue)]">Atlas</span>
        </span>
      </Link>

      <nav className="flex flex-col gap-1">
        {NAV.map((item) => {
          const active =
            pathname === item.href || pathname.startsWith(item.href + "/");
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
                  layoutId="sidebar-active"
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

      <div className="mt-auto px-2 text-[11px] text-text-secondary">
        <p className="font-medium text-text-primary/80">Locara Atlas</p>
        <p>v1.0 — MVP</p>
      </div>
    </aside>
  );
}
