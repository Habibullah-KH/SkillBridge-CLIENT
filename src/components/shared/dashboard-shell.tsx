"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { GraduationCap, LogOut, Menu, X } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useAuth } from "@/hooks/use-auth";
import { getAvatarUrl, getInitials } from "@/lib/format";
import { cn } from "@/lib/utils";

export interface DashboardNavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  exact?: boolean;
}

interface DashboardShellProps {
  roleLabel: string;
  roleBadgeTone?: "primary" | "warning";
  navItems: DashboardNavItem[];
  subtitle?: string;
  children: React.ReactNode;
}

export function DashboardShell({
  roleLabel,
  roleBadgeTone = "primary",
  navItems,
  subtitle,
  children,
}: DashboardShellProps) {
  const pathname = usePathname();
  const { user, signOut } = useAuth();
  const [mobileOpen, setMobileOpen] = React.useState(false);

  const avatarUrl = getAvatarUrl(user);

  const isActive = (item: DashboardNavItem) => {
    if (item.exact) return pathname === item.href;
    return pathname === item.href || pathname.startsWith(`${item.href}/`);
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-surface">
      {/* Persistent Left Sidebar (Desktop) + Responsive Top Bar (Mobile) */}
      <aside className="lg:w-64 lg:min-h-screen bg-surface-container-lowest border-b lg:border-b-0 lg:border-r border-outline-variant flex flex-col justify-between shrink-0 lg:sticky lg:top-0 lg:h-screen">
        <div className="p-4 lg:p-6 flex flex-col gap-5">
          <div className="flex items-center justify-between gap-2">
            <Link href="/" className="flex items-center gap-2.5">
              <span className="size-9 rounded-lg bg-primary text-on-primary flex items-center justify-center">
                <GraduationCap className="size-5" aria-hidden="true" />
              </span>
              <span className="font-headline text-lg font-bold text-on-surface">
                SkillBridge
              </span>
            </Link>

            <div className="flex items-center gap-2">
              <span
                className={cn(
                  "px-2.5 py-0.5 rounded-full font-semibold text-xs",
                  roleBadgeTone === "warning"
                    ? "bg-warning-container text-on-warning-container"
                    : "bg-primary-container text-on-primary-container"
                )}
              >
                {roleLabel}
              </span>
              <button
                type="button"
                aria-label="Toggle workspace menu"
                aria-expanded={mobileOpen}
                onClick={() => setMobileOpen((prev) => !prev)}
                className="lg:hidden inline-flex items-center justify-center size-9 rounded-lg border border-outline-variant text-on-surface-variant hover:bg-surface-container-low"
              >
                {mobileOpen ? (
                  <X className="size-4.5" aria-hidden="true" />
                ) : (
                  <Menu className="size-4.5" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          <nav
            aria-label={`${roleLabel} workspace`}
            className={cn(
              "flex-col gap-1.5",
              mobileOpen ? "flex" : "hidden lg:flex"
            )}
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "flex items-center gap-2.5 px-3 py-2.5 rounded-lg font-semibold text-sm whitespace-nowrap transition-colors duration-150",
                    active
                      ? "bg-primary-container text-on-primary-container"
                      : "text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface"
                  )}
                >
                  <Icon className="size-5 shrink-0" aria-hidden="true" />
                  {item.label}
                </Link>
              );
            })}

            <button
              type="button"
              onClick={() => void signOut("/login")}
              className="lg:hidden mt-2 flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-on-error-container hover:bg-error-container font-semibold text-sm whitespace-nowrap transition-colors"
            >
              <LogOut className="size-5 shrink-0" aria-hidden="true" />
              Sign Out
            </button>
          </nav>
        </div>

        {/* User Summary Footer (Desktop) */}
        <div className="hidden lg:flex flex-col gap-3 p-5 border-t border-outline-variant">
          <div className="flex items-center gap-3 min-w-0">
            <Avatar className="size-10 border border-outline-variant shrink-0">
              {avatarUrl && <AvatarImage src={avatarUrl} alt={user?.name || "User"} />}
              <AvatarFallback className="bg-primary-container text-on-primary-container font-semibold text-xs">
                {getInitials(user?.name)}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="font-semibold text-sm text-on-surface truncate">
                {user?.name || "Account"}
              </p>
              <p className="font-body text-xs text-on-surface-variant truncate">
                {subtitle || user?.email}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void signOut("/login")}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-outline-variant text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface font-semibold text-xs transition-colors"
          >
            <LogOut className="size-3.5" aria-hidden="true" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto flex flex-col gap-6">
        {children}
      </main>
    </div>
  );
}
