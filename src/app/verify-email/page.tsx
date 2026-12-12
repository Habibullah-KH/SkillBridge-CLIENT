"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AlertCircle, CheckCircle2, Loader2, MailCheck, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { AuthShell } from "@/components/auth/auth-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient, getAppOrigin } from "@/lib/auth-client";

type VerifyState = "pending" | "verifying" | "verified" | "error";

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const initialEmail = searchParams.get("email") || "";

  const [email, setEmail] = React.useState(initialEmail);
  const [status, setStatus] = React.useState<VerifyState>(
    token ? "verifying" : "pending"
  );
  const [message, setMessage] = React.useState<string>("");
  const [isResending, setIsResending] = React.useState(false);

  const attemptedTokenRef = React.useRef<string | null>(null);

  React.useEffect(() => {
    if (!token || attemptedTokenRef.current === token) return;
    attemptedTokenRef.current = token;

    async function verify() {
      setStatus("verifying");
      try {
        const res = await authClient.verifyEmail({
          query: { token: token as string },
        });
        if (res.error) {
          setStatus("error");
          setMessage(
            res.error.message ||
              "Verification link is invalid or expired. Please request a new link."
          );
          return;
        }
        setStatus("verified");
        setMessage("Your email has been verified! You can now sign in.");
        toast.success("Email verified successfully!");
      } catch {
        setStatus("error");
        setMessage(
          "We could not verify this link. It may have expired—please request a new verification email."
        );
      }
    }

    void verify();
  }, [token]);

  async function handleResend(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) {
      toast.error("Please enter your email address.");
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
      toast.success("Verification link sent! Check your inbox.");
    } catch {
      toast.error("Failed to resend verification email.");
    } finally {
      setIsResending(false);
    }
  }

  return (
    <AuthShell activeTab="verify">
      <section className="flex flex-col items-center text-center gap-4 py-2">
        {status === "verifying" && (
          <>
            <span className="size-14 rounded-full bg-primary-container text-primary flex items-center justify-center">
              <Loader2 className="size-7 animate-spin" aria-hidden="true" />
            </span>
            <div className="flex flex-col gap-1.5">
              <h1 className="font-headline text-2xl font-bold text-on-surface">
                Verifying your email…
              </h1>
              <p className="font-body text-sm text-on-surface-variant">
                Please wait while we confirm your verification token.
              </p>
            </div>
          </>
        )}

        {status === "verified" && (
          <>
            <span className="size-14 rounded-full bg-success-container text-on-success-container flex items-center justify-center">
              <CheckCircle2 className="size-7" aria-hidden="true" />
            </span>
            <div className="flex flex-col gap-1.5">
              <h1 className="font-headline text-2xl font-bold text-on-surface">
                Email verified
              </h1>
              <p className="font-body text-sm text-on-surface-variant">{message}</p>
            </div>
            <Link
              href={`/login${email ? `?email=${encodeURIComponent(email)}` : ""}`}
              className="w-full py-2.5 rounded-lg bg-primary text-on-primary font-semibold text-sm hover:bg-primary/90 text-center shadow-xs"
            >
              Continue to Sign In
            </Link>
          </>
        )}

        {status === "error" && (
          <>
            <span className="size-14 rounded-full bg-error-container text-on-error-container flex items-center justify-center">
              <AlertCircle className="size-7" aria-hidden="true" />
            </span>
            <div className="flex flex-col gap-1.5">
              <h1 className="font-headline text-2xl font-bold text-on-surface">
                Verification failed
              </h1>
              <p className="font-body text-sm text-on-surface-variant">{message}</p>
            </div>
          </>
        )}

        {status === "pending" && (
          <>
            <span className="size-14 rounded-full bg-primary-container text-primary flex items-center justify-center">
              <MailCheck className="size-7" aria-hidden="true" />
            </span>
            <div className="flex flex-col gap-1.5">
              <h1 className="font-headline text-2xl font-bold text-on-surface">
                Check your email
              </h1>
              <p className="font-body text-sm text-on-surface-variant text-pretty">
                {email ? (
                  <>
                    We sent a verification link to{" "}
                    <strong className="text-on-surface">{email}</strong>. Click the link
                    to activate your account.
                  </>
                ) : (
                  "Enter your account email below if you need a fresh verification link, or click the link from your inbox."
                )}
              </p>
            </div>
            <div className="w-full p-3 rounded-lg bg-success-container text-on-success-container flex items-center justify-center gap-2">
              <ShieldCheck className="size-4.5" aria-hidden="true" />
              <span className="font-semibold text-xs">
                Verification status: Pending confirmation
              </span>
            </div>
          </>
        )}

        {(status === "pending" || status === "error") && (
          <form onSubmit={handleResend} className="w-full flex flex-col gap-3 pt-2 text-left">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="verify-email-input" className="text-xs font-semibold text-on-surface">
                Email address
              </Label>
              <Input
                id="verify-email-input"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="h-10 bg-surface-container-lowest"
              />
            </div>

            <Button
              type="submit"
              disabled={isResending}
              className="w-full h-10 font-semibold text-sm"
            >
              {isResending && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
              Resend Verification Email
            </Button>

            <Link
              href="/login"
              className="w-full py-2.5 rounded-lg border border-outline-variant bg-surface-container-lowest text-on-surface font-semibold text-sm hover:bg-surface-container-low text-center"
            >
              Return to Sign In
            </Link>
          </form>
        )}
      </section>
    </AuthShell>
  );
}

export default function VerifyEmailPage() {
  return (
    <React.Suspense
      fallback={
        <AuthShell activeTab="verify">
          <div className="h-64 animate-pulse rounded-lg bg-surface-container-low" />
        </AuthShell>
      }
    >
      <VerifyEmailContent />
    </React.Suspense>
  );
}
