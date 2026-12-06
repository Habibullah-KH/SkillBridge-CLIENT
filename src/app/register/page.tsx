"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { AuthShell } from "@/components/auth/auth-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authApi } from "@/lib/api";
import { signUpEmailWithRole } from "@/lib/auth-client";
import { registerSchema } from "@/lib/schemas";
import { AUTH_QUERY_KEY, getDashboardPathForRole, useAuth } from "@/hooks/use-auth";
import { useQueryClient } from "@tanstack/react-query";
import { cn } from "@/lib/utils";
import type { UserRole } from "@/types";

type RegisterRole = Extract<UserRole, "STUDENT" | "TUTOR">;

function RegisterFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const { user, isAuthenticated, isBanned } = useAuth();

  const initialRole: RegisterRole =
    searchParams.get("role")?.toUpperCase() === "TUTOR" ? "TUTOR" : "STUDENT";

  const [role, setRole] = React.useState<RegisterRole>(initialRole);
  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [fieldErrors, setFieldErrors] = React.useState<{
    name?: string;
    email?: string;
    password?: string;
    role?: string;
  }>({});
  const [formError, setFormError] = React.useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  React.useEffect(() => {
    if (isAuthenticated && user && !isBanned) {
      router.replace(getDashboardPathForRole(user.role));
    }
  }, [isAuthenticated, user, isBanned, router]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormError(null);
    setFieldErrors({});

    const parsed = registerSchema.safeParse({ name, email, password, role });
    if (!parsed.success) {
      const errs: typeof fieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof typeof fieldErrors;
        if (!errs[key]) errs[key] = issue.message;
      }
      setFieldErrors(errs);
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await signUpEmailWithRole(parsed.data);

      if (res.error) {
        const msg = res.error.message || "Unable to create account.";
        setFormError(msg);
        toast.error(msg);
        return;
      }

      // Check whether Better Auth signed the user in immediately or requires email verification
      const meRes = await authApi.getMe().catch(() => null);
      const createdUser = meRes?.data;

      if (createdUser && createdUser.emailVerified !== false) {
        queryClient.setQueryData(AUTH_QUERY_KEY, createdUser);
        toast.success("Account created! Welcome to SkillBridge.");
        router.push(
          createdUser.role === "TUTOR" ? "/tutor/profile" : "/dashboard"
        );
        return;
      }

      toast.success("Account created! Please check your email to verify your address.");
      router.push(
        `/verify-email?email=${encodeURIComponent(parsed.data.email)}&sent=1`
      );
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Registration failed. Please try again.";
      setFormError(message);
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthShell activeTab="register">
      <section className="flex flex-col gap-5">
        <div>
          <h1 className="font-headline text-2xl font-bold text-on-surface">
            Create your account
          </h1>
          <p className="font-body text-sm text-on-surface-variant">
            Join SkillBridge as a Student or Tutor.
          </p>
        </div>

        {formError && (
          <div
            role="alert"
            className="p-3.5 rounded-lg bg-error-container text-on-error-container flex items-start gap-2"
          >
            <AlertCircle className="size-4.5 shrink-0 mt-0.5" aria-hidden="true" />
            <span className="font-body text-xs leading-relaxed">{formError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold text-on-surface">
              I want to join as
            </span>
            <div
              className="grid grid-cols-2 gap-3"
              role="radiogroup"
              aria-label="Account role"
            >
              <button
                type="button"
                role="radio"
                aria-checked={role === "STUDENT"}
                onClick={() => setRole("STUDENT")}
                className={cn(
                  "p-3 rounded-lg text-left flex flex-col gap-0.5 transition-colors",
                  role === "STUDENT"
                    ? "border-2 border-primary bg-primary-container/40"
                    : "border border-outline-variant bg-surface-container-lowest hover:border-primary/50"
                )}
              >
                <span className="font-semibold text-sm text-on-surface">Student</span>
                <span className="font-body text-xs text-on-surface-variant">
                  Book 1-on-1 tutors
                </span>
              </button>

              <button
                type="button"
                role="radio"
                aria-checked={role === "TUTOR"}
                onClick={() => setRole("TUTOR")}
                className={cn(
                  "p-3 rounded-lg text-left flex flex-col gap-0.5 transition-colors",
                  role === "TUTOR"
                    ? "border-2 border-primary bg-primary-container/40"
                    : "border border-outline-variant bg-surface-container-lowest hover:border-primary/50"
                )}
              >
                <span className="font-semibold text-sm text-on-surface">Tutor</span>
                <span className="font-body text-xs text-on-surface-variant">
                  Teach &amp; earn
                </span>
              </button>
            </div>
            {fieldErrors.role && (
              <p className="text-xs text-error font-medium">{fieldErrors.role}</p>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="register-name" className="text-xs font-semibold text-on-surface">
              Full name
            </Label>
            <Input
              id="register-name"
              type="text"
              autoComplete="name"
              placeholder="Jordan Patel"
              value={name}
              onChange={(e) => setName(e.target.value)}
              aria-invalid={Boolean(fieldErrors.name)}
              className="h-10 bg-surface-container-lowest"
            />
            {fieldErrors.name && (
              <p className="text-xs text-error font-medium">{fieldErrors.name}</p>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="register-email" className="text-xs font-semibold text-on-surface">
              Email address
            </Label>
            <Input
              id="register-email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-invalid={Boolean(fieldErrors.email)}
              className="h-10 bg-surface-container-lowest"
            />
            {fieldErrors.email && (
              <p className="text-xs text-error font-medium">{fieldErrors.email}</p>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label
              htmlFor="register-password"
              className="text-xs font-semibold text-on-surface"
            >
              Password
            </Label>
            <Input
              id="register-password"
              type="password"
              autoComplete="new-password"
              placeholder="At least 8 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              aria-invalid={Boolean(fieldErrors.password)}
              className="h-10 bg-surface-container-lowest"
            />
            {fieldErrors.password && (
              <p className="text-xs text-error font-medium">{fieldErrors.password}</p>
            )}
          </div>

          <Button
            type="submit"
            disabled={isSubmitting}
            className="w-full h-10 font-semibold text-sm shadow-xs"
          >
            {isSubmitting && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
            Create Account
          </Button>
        </form>

        <p className="text-center font-body text-xs text-on-surface-variant">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-primary hover:underline">
            Sign In
          </Link>
        </p>
      </section>
    </AuthShell>
  );
}

export default function RegisterPage() {
  return (
    <React.Suspense
      fallback={
        <AuthShell activeTab="register">
          <div className="h-80 animate-pulse rounded-lg bg-surface-container-low" />
        </AuthShell>
      }
    >
      <RegisterFormContent />
    </React.Suspense>
  );
}
