"use client";

import * as React from "react";
import Link from "next/link";
import { GraduationCap } from "lucide-react";
import { cn } from "@/lib/utils";

interface AuthShellProps {
  activeTab: "login" | "register" | "verify";
  children: React.ReactNode;
}

export function AuthShell({ activeTab, children }: AuthShellProps) {
  return (
    <div className="min-h-screen bg-surface flex flex-col justify-between gap-6 px-4 py-8 sm:py-12">
      <div className="max-w-md w-full mx-auto flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="size-9 rounded-lg bg-primary text-on-primary flex items-center justify-center">
            <GraduationCap className="size-5" aria-hidden="true" />
          </span>
          <span className="font-headline text-lg font-bold text-on-surface">
            SkillBridge
          </span>
        </Link>
        <Link
          href="/"
          className="font-semibold text-xs text-on-surface-variant hover:text-primary transition-colors"
        >
          Back to home
        </Link>
      </div>

      <main className="max-w-md w-full mx-auto bg-surface-container-lowest border border-outline-variant rounded-2xl p-6 sm:p-8 shadow-md flex flex-col gap-6">
        <nav
          aria-label="Authentication views"
          className="grid grid-cols-3 p-1 rounded-lg bg-surface-container-low border border-outline-variant"
        >
          <Link
            href="/login"
            aria-current={activeTab === "login" ? "page" : undefined}
            className={cn(
              "py-2 rounded-md text-center font-semibold text-xs transition-colors",
              activeTab === "login"
                ? "bg-surface-container-lowest text-on-surface shadow-xs"
                : "text-on-surface-variant hover:text-on-surface"
            )}
          >
            Sign In
          </Link>
          <Link
            href="/register"
            aria-current={activeTab === "register" ? "page" : undefined}
            className={cn(
              "py-2 rounded-md text-center font-semibold text-xs transition-colors",
              activeTab === "register"
                ? "bg-surface-container-lowest text-on-surface shadow-xs"
                : "text-on-surface-variant hover:text-on-surface"
            )}
          >
            Register
          </Link>
          <Link
            href="/verify-email"
            aria-current={activeTab === "verify" ? "page" : undefined}
            className={cn(
              "py-2 rounded-md text-center font-semibold text-xs transition-colors",
              activeTab === "verify"
                ? "bg-surface-container-lowest text-on-surface shadow-xs"
                : "text-on-surface-variant hover:text-on-surface"
            )}
          >
            Verify Email
          </Link>
        </nav>

        {children}
      </main>

      <p className="text-center font-body text-xs text-on-surface-variant">
        Protected by SkillBridge Trust &amp; Safety
      </p>
    </div>
  );
}
