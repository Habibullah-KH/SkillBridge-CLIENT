import { Star } from "lucide-react";
import { cn } from "@/lib/utils";
import type { BookingStatus, UserRole, UserStatus } from "@/types";

export function BookingStatusBadge({ status }: { status: BookingStatus }) {
  const styles =
    status === "CANCELLED"
      ? "bg-error-container text-on-error-container"
      : "bg-success-container text-on-success-container";

  return (
    <span
      className={cn(
        "inline-flex items-center px-2.5 py-0.5 rounded-full font-semibold text-xs tracking-wide",
        styles
      )}
    >
      {status}
    </span>
  );
}

export function UserStatusBadge({ status }: { status: UserStatus }) {
  const styles =
    status === "BANNED"
      ? "bg-error-container text-on-error-container"
      : "bg-success-container text-on-success-container";

  return (
    <span
      className={cn(
        "inline-flex items-center px-2.5 py-0.5 rounded-full font-semibold text-xs tracking-wide",
        styles
      )}
    >
      {status}
    </span>
  );
}

export function RoleBadge({ role }: { role: UserRole }) {
  const styles =
    role === "ADMIN"
      ? "bg-warning-container text-on-warning-container"
      : role === "TUTOR"
        ? "bg-primary-container text-on-primary-container"
        : "bg-surface-container-low text-on-surface-variant";

  return (
    <span
      className={cn(
        "inline-flex items-center px-2.5 py-0.5 rounded-full font-semibold text-xs tracking-wide",
        styles
      )}
    >
      {role}
    </span>
  );
}

export function FeaturedBadge() {
  return (
    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-warning-container text-on-warning-container font-semibold text-xs tracking-wide shrink-0">
      <Star className="size-3.5 fill-star text-star" aria-hidden="true" />
      FEATURED
    </span>
  );
}

export function VerifiedBadge() {
  return (
    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container font-semibold text-xs tracking-wide shrink-0">
      VERIFIED
    </span>
  );
}
