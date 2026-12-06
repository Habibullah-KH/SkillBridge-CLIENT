"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Ban, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getDashboardPathForRole, useAuth } from "@/hooks/use-auth";
import type { UserRole } from "@/types";

interface RoleGuardProps {
  allowedRole: UserRole;
  children: React.ReactNode;
}

export function RoleGuard({ allowedRole, children }: RoleGuardProps) {
  const { user, isLoading, isAuthenticated, isBanned, signOut } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  React.useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      const redirectParam = pathname ? `?redirect=${encodeURIComponent(pathname)}` : "";
      router.replace(`/login${redirectParam}`);
    }
  }, [isLoading, isAuthenticated, pathname, router]);

  if (isLoading || (!isAuthenticated && !isBanned)) {
    return (
      <div className="min-h-screen bg-surface flex flex-col lg:flex-row">
        <aside className="lg:w-64 bg-surface-container-lowest border-b lg:border-b-0 lg:border-r border-outline-variant p-6 flex flex-col gap-4 animate-pulse">
          <div className="h-9 w-36 rounded bg-surface-container" />
          <div className="h-10 w-full rounded bg-surface-container-low" />
          <div className="h-10 w-full rounded bg-surface-container-low" />
          <div className="h-10 w-full rounded bg-surface-container-low" />
        </aside>
        <main className="flex-1 p-6 lg:p-8 max-w-6xl w-full mx-auto flex flex-col gap-6 animate-pulse">
          <div className="h-9 w-56 rounded bg-surface-container" />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="h-24 rounded-md bg-surface-container-lowest border border-outline-variant" />
            <div className="h-24 rounded-md bg-surface-container-lowest border border-outline-variant" />
            <div className="h-24 rounded-md bg-surface-container-lowest border border-outline-variant" />
          </div>
          <div className="h-64 rounded-md bg-surface-container-lowest border border-outline-variant" />
        </main>
      </div>
    );
  }

  if (isBanned) {
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-surface-container-lowest border border-outline-variant rounded-xl p-8 shadow-md text-center flex flex-col items-center gap-4">
          <span className="size-14 rounded-full bg-error-container text-on-error-container flex items-center justify-center">
            <Ban className="size-7" aria-hidden="true" />
          </span>
          <h1 className="font-headline text-2xl font-bold text-on-surface">
            Account Suspended
          </h1>
          <p className="font-body text-sm text-on-surface-variant text-pretty">
            Your SkillBridge account ({user?.email}) has been banned by an administrator.
            You cannot access workspaces or book/manage sessions while banned.
          </p>
          <div className="flex items-center gap-3 pt-2 w-full">
            <Link
              href="/"
              className="flex-1 py-2.5 rounded-lg border border-outline-variant font-semibold text-sm text-on-surface hover:bg-surface-container-low text-center"
            >
              Return Home
            </Link>
            <Button
              type="button"
              variant="destructive"
              onClick={() => void signOut("/login")}
              className="flex-1 h-10 font-semibold"
            >
              Sign Out
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (user && user.role !== allowedRole) {
    const ownWorkspace = getDashboardPathForRole(user.role);
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-surface-container-lowest border border-outline-variant rounded-xl p-8 shadow-md text-center flex flex-col items-center gap-4">
          <span className="size-14 rounded-full bg-warning-container text-on-warning-container flex items-center justify-center">
            <ShieldAlert className="size-7" aria-hidden="true" />
          </span>
          <div className="flex flex-col gap-1">
            <span className="font-mono text-xs font-semibold text-warning uppercase tracking-wider">
              403 Forbidden
            </span>
            <h1 className="font-headline text-2xl font-bold text-on-surface">
              Access Restricted
            </h1>
          </div>
          <p className="font-body text-sm text-on-surface-variant text-pretty">
            This area requires a <strong>{allowedRole}</strong> account. You are currently
            signed in as <strong>{user.role}</strong>.
          </p>
          <div className="flex items-center gap-3 pt-2 w-full">
            <Link
              href="/"
              className="flex-1 py-2.5 rounded-lg border border-outline-variant font-semibold text-sm text-on-surface hover:bg-surface-container-low text-center"
            >
              Home
            </Link>
            <Link
              href={ownWorkspace}
              className="flex-1 py-2.5 rounded-lg bg-primary text-on-primary font-semibold text-sm hover:bg-primary/90 text-center"
            >
              My Workspace
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
