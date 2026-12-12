"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle, Loader2, MailCheck } from "lucide-react";
import { toast } from "sonner";
import { AuthShell } from "@/components/auth/auth-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authApi } from "@/lib/api";
import { authClient, getAppOrigin } from "@/lib/auth-client";
import { loginSchema } from "@/lib/schemas";
import { AUTH_QUERY_KEY, getDashboardPathForRole, useAuth } from "@/hooks/use-auth";
import { useQueryClient } from "@tanstack/react-query";

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const { user, isAuthenticated, isBanned } = useAuth();

  const redirectParam = searchParams.get("redirect");

  const [email, setEmail] = React.useState(searchParams.get("email") || "");
  const [password, setPassword] = React.useState("");
  const [fieldErrors, setFieldErrors] = React.useState<{
    email?: string;
    password?: string;
  }>({});
  const [formError, setFormError] = React.useState<string | null>(null);
  const [needsVerification, setNeedsVerification] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [isResending, setIsResending] = React.useState(false);

  React.useEffect(() => {
    if (isAuthenticated && user && !isBanned) {
      const target =
        redirectParam && redirectParam.startsWith("/")
          ? redirectParam
          : getDashboardPathForRole(user.role);
      router.replace(target);
    }
  }, [isAuthenticated, user, isBanned, redirectParam, router]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormError(null);
    setFieldErrors({});
    setNeedsVerification(false);

    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) {
      const errs: { email?: string; password?: string } = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as "email" | "password";
        if (!errs[key]) errs[key] = issue.message;
      }
      setFieldErrors(errs);
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await authClient.signIn.email({
        email: parsed.data.email,
        password: parsed.data.password,
      });

      if (result.error) {
        const msg = result.error.message || "Invalid email or password.";
        const status = result.error.status;
        if (
          status === 403 ||
          msg.toLowerCase().includes("verif") ||
          result.error.code === "EMAIL_NOT_VERIFIED"
        ) {
          setNeedsVerification(true);
          setFormError(
            "Your email address is not verified yet. Please verify your email before signing in."
          );
        } else {
          setFormError(msg);
        }
        toast.error(msg);
        return;
      }

      // Hydrate full user record including role, status, and tutorProfile
      const meRes = await authApi.getMe().catch(() => null);
      const signedInUser = meRes?.data;

      if (signedInUser?.status === "BANNED") {
        await authClient.signOut().catch(() => undefined);
        queryClient.setQueryData(AUTH_QUERY_KEY, null);
        const bannedMsg =
          "Your account has been suspended by an administrator. Please contact support.";
        setFormError(bannedMsg);
        toast.error(bannedMsg);
        return;
      }

      if (signedInUser) {
        queryClient.setQueryData(AUTH_QUERY_KEY, signedInUser);
      } else {
        await queryClient.invalidateQueries({ queryKey: AUTH_QUERY_KEY });
      }

      toast.success("Welcome back to SkillBridge!");
      const destination =
        redirectParam && redirectParam.startsWith("/")
          ? redirectParam
          : getDashboardPathForRole(signedInUser?.role);
      router.push(destination);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Unable to sign in. Please try again.";
      setFormError(message);
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleResendVerification() {
    if (!email.trim()) {
      toast.error("Enter your email address first.");
      return;
    }
    setIsResending(true);
    try {
      const res = await authClient.sendVerificationEmail({
        email: email.trim(),
        callbackURL: `${getAppOrigin()}/verify-email`,
      });
      if (res.error) {
        toast.error(res.error.message || "Could not resend verification email.");
        return;
      }
      toast.success("Verification email sent! Please check your inbox.");
    } catch {
      toast.error("Could not resend verification email.");
    } finally {
      setIsResending(false);
    }
  }

  return (
    <AuthShell activeTab="login">
      <section className="flex flex-col gap-5">
        <div>
          <h1 className="font-headline text-2xl font-bold text-on-surface">
            Welcome back
          </h1>
          <p className="font-body text-sm text-on-surface-variant">
            Sign in to manage your sessions and schedule.
          </p>
        </div>

        {formError && (
          <div
            role="alert"
            className="p-3.5 rounded-lg bg-error-container text-on-error-container flex flex-col gap-2"
          >
            <div className="flex items-start gap-2">
              <AlertCircle className="size-4.5 shrink-0 mt-0.5" aria-hidden="true" />
              <span className="font-body text-xs leading-relaxed">{formError}</span>
            </div>
            {needsVerification && (
              <div className="flex flex-wrap items-center gap-2 pl-6">
                <button
                  type="button"
                  disabled={isResending}
                  onClick={handleResendVerification}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold underline hover:opacity-80 disabled:opacity-50"
                >
                  <MailCheck className="size-3.5" aria-hidden="true" />
                  {isResending ? "Sending..." : "Resend verification email"}
                </button>
                <span className="text-xs opacity-60">·</span>
                <Link
                  href={`/verify-email${email ? `?email=${encodeURIComponent(email)}` : ""}`}
                  className="text-xs font-semibold underline hover:opacity-80"
                >
                  Open verify screen
                </Link>
              </div>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="login-email" className="text-xs font-semibold text-on-surface">
              Email address
            </Label>
            <Input
              id="login-email"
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
            <div className="flex items-center justify-between">
              <Label htmlFor="login-password" className="text-xs font-semibold text-on-surface">
                Password
              </Label>
            </div>
            <Input
              id="login-password"
              type="password"
              autoComplete="current-password"
              placeholder="Enter your password"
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
            Sign In
          </Button>
        </form>

        <p className="text-center font-body text-xs text-on-surface-variant">
          New to SkillBridge?{" "}
          <Link href="/register" className="font-semibold text-primary hover:underline">
            Create an account
          </Link>
        </p>
      </section>
    </AuthShell>
  );
}

export default function LoginPage() {
  return (
    <React.Suspense
      fallback={
        <AuthShell activeTab="login">
          <div className="h-64 animate-pulse rounded-lg bg-surface-container-low" />
        </AuthShell>
      }
    >
      <LoginFormContent />
    </React.Suspense>
  );
}
