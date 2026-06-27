"use client";

import { useState } from "react";
import { Building2, ChevronDown, LogOut, User as UserIcon } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { signOut } from "@/lib/actions/auth";
import type { Organization, User } from "@/lib/types";

export function Topbar({ user, organization }: { user: User; organization: Organization }) {
  const [pending, setPending] = useState(false);
  const initials = user.name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-border bg-[var(--color-background)]/80 px-4 backdrop-blur md:px-6">
      <div className="flex items-center gap-2 text-sm text-text-secondary">
        <Building2 className="h-4 w-4" />
        <span className="font-medium text-text-primary">{organization.name}</span>
      </div>

      <DropdownMenu>
        <DropdownMenuTrigger className="flex items-center gap-2 rounded-lg px-2 py-1.5 transition-colors hover:bg-[var(--color-surface)] focus:outline-none">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-b from-[#2e86ab] to-[#1a3c5e] text-xs font-semibold text-white">
            {initials}
          </span>
          <span className="hidden text-left sm:block">
            <span className="block text-sm font-medium leading-tight">{user.name}</span>
            <span className="block text-[11px] capitalize leading-tight text-text-secondary">
              {user.role}
            </span>
          </span>
          <ChevronDown className="h-4 w-4 text-text-secondary" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-52">
          <DropdownMenuLabel>
            <p className="text-sm font-medium text-text-primary">{user.name}</p>
            <p className="text-xs font-normal text-text-secondary">{user.email}</p>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem disabled>
            <UserIcon className="h-4 w-4" /> Account settings
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <form
            action={async () => {
              setPending(true);
              await signOut();
            }}
          >
            <button type="submit" className="w-full" disabled={pending}>
              <DropdownMenuItem className="text-[var(--color-error)] focus:text-[var(--color-error)]">
                <LogOut className="h-4 w-4" /> {pending ? "Signing out…" : "Sign out"}
              </DropdownMenuItem>
            </button>
          </form>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  );
}
