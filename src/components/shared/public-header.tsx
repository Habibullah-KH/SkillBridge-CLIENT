"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { GraduationCap, LayoutDashboard, LogOut, Menu, User as UserIcon, X } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth, getDashboardPathForRole } from "@/hooks/use-auth";
import { getAvatarUrl, getInitials } from "@/lib/format";
import { cn } from "@/lib/utils";

export function PublicHeader() {
  const pathname = usePathname();
  const { user, isLoading, isAuthenticated, signOut } = useAuth();
  const [mobileOpen, setMobileOpen] = React.useState(false);

  const dashboardHref = getDashboardPathForRole(user?.role);
  const profileHref =
    user?.role === "TUTOR"
      ? "/tutor/profile"
      : user?.role === "ADMIN"
        ? "/admin"
        : "/dashboard/profile";

  const avatarUrl = getAvatarUrl(user);

  return (
    <header className="sticky top-0 z-30 bg-surface-container-lowest border-b border-outline-variant">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-8">
          <Link
            href="/"
            className="flex items-center gap-2.5 focus-visible:outline-2 focus-visible:outline-primary rounded-lg"
          >
            <span className="size-9 rounded-lg bg-primary text-on-primary flex items-center justify-center">
              <GraduationCap className="size-5" aria-hidden="true" />
            </span>
            <span className="font-headline text-lg font-bold text-on-surface">
              SkillBridge
            </span>
          </Link>

          <nav aria-label="Primary" className="hidden md:flex items-center gap-6">
            <Link
              href="/tutors"
              className={cn(
                "font-semibold text-sm transition-colors duration-150",
                pathname.startsWith("/tutors")
                  ? "text-primary"
                  : "text-on-surface-variant hover:text-primary"
              )}
            >
              Browse Tutors
            </Link>
            <Link
              href="/#how-it-works"
              className="font-semibold text-sm text-on-surface-variant hover:text-primary transition-colors duration-150"
            >
              How It Works
            </Link>
            <Link
              href="/#categories"
              className="font-semibold text-sm text-on-surface-variant hover:text-primary transition-colors duration-150"
            >
              Subjects
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-3">
          {isLoading ? (
            <div className="hidden sm:flex items-center gap-3">
              <div className="h-9 w-24 rounded-lg bg-surface-container-low animate-pulse" />
            </div>
          ) : isAuthenticated && user ? (
            <div className="hidden sm:flex items-center gap-3">
              <Link
                href={dashboardHref}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg font-semibold text-sm text-on-surface hover:bg-surface-container-low transition-colors"
              >
                <LayoutDashboard className="size-4 text-primary" aria-hidden="true" />
                My Dashboard
              </Link>
              <DropdownMenu>
                <DropdownMenuTrigger className="flex items-center gap-2 rounded-full focus-visible:outline-2 focus-visible:outline-primary">
                  <Avatar className="size-9 border border-outline-variant">
                    {avatarUrl && <AvatarImage src={avatarUrl} alt={user.name} />}
                    <AvatarFallback className="bg-primary-container text-on-primary-container font-semibold text-xs">
                      {getInitials(user.name)}
                    </AvatarFallback>
                  </Avatar>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-0.5">
                      <p className="text-sm font-semibold text-on-surface truncate">
                        {user.name}
                      </p>
                      <p className="text-xs text-on-surface-variant truncate">
                        {user.email}
                      </p>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem>
                    <Link href={dashboardHref} className="flex items-center gap-2 w-full">
                      <LayoutDashboard className="size-4" aria-hidden="true" />
                      Dashboard
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem>
                    <Link href={profileHref} className="flex items-center gap-2 w-full">
                      <UserIcon className="size-4" aria-hidden="true" />
                      Profile Settings
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    variant="destructive"
                    onClick={() => void signOut("/login")}
                  >
                    <LogOut className="size-4" aria-hidden="true" />
                    Sign Out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          ) : (
            <div className="hidden sm:flex items-center gap-3">
              <Link
                href="/login"
                className="px-4 py-2 rounded-lg font-semibold text-sm text-on-surface hover:bg-surface-container-low transition-colors duration-150"
              >
                Sign In
              </Link>
              <Link
                href="/register"
                className="inline-flex items-center justify-center px-4 py-2 rounded-lg bg-primary text-on-primary font-semibold text-sm hover:bg-primary/90 transition-colors duration-150 shadow-xs"
              >
                Get Started
              </Link>
            </div>
          )}

          <button
            type="button"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center size-10 rounded-lg border border-outline-variant text-on-surface-variant hover:bg-surface-container-low"
          >
            {mobileOpen ? (
              <X className="size-5" aria-hidden="true" />
            ) : (
              <Menu className="size-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-outline-variant bg-surface-container-lowest px-4 py-4 flex flex-col gap-3">
          <Link
            href="/tutors"
            onClick={() => setMobileOpen(false)}
            className="py-2 font-semibold text-sm text-on-surface"
          >
            Browse Tutors
          </Link>
          <Link
            href="/#how-it-works"
            onClick={() => setMobileOpen(false)}
            className="py-2 font-semibold text-sm text-on-surface-variant"
          >
            How It Works
          </Link>
          <Link
            href="/#categories"
            onClick={() => setMobileOpen(false)}
            className="py-2 font-semibold text-sm text-on-surface-variant"
          >
            Subjects
          </Link>

          <div className="pt-3 border-t border-outline-variant flex items-center gap-3">
            {isAuthenticated && user ? (
              <>
                <Link
                  href={dashboardHref}
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center py-2.5 rounded-lg bg-primary text-on-primary font-semibold text-sm"
                >
                  My Dashboard
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    void signOut("/login");
                  }}
                  className="flex-1 text-center py-2.5 rounded-lg border border-outline-variant font-semibold text-sm text-on-surface"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center py-2.5 rounded-lg border border-outline-variant font-semibold text-sm text-on-surface"
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center py-2.5 rounded-lg bg-primary text-on-primary font-semibold text-sm"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
