import type { AvailabilitySlot, TutorProfile } from "@/types";

export const DAYS_OF_WEEK = [
  "MONDAY",
  "TUESDAY",
  "WEDNESDAY",
  "THURSDAY",
  "FRIDAY",
  "SATURDAY",
  "SUNDAY",
] as const;

export function formatDayLabel(day: string): string {
  const lower = day.toLowerCase();
  return lower.charAt(0).toUpperCase() + lower.slice(1);
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatCurrencyExact(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatSessionDate(dateStr: string): string {
  if (!dateStr) return "";
  const parsed = new Date(dateStr.includes("T") ? dateStr : `${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  }).format(parsed);
}

export function getInitials(name?: string | null): string {
  if (!name) return "SB";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function getTutorRating(tutor: TutorProfile): number {
  if (tutor.averageRating !== undefined && tutor.averageRating !== null) {
    return Number(tutor.averageRating);
  }
  if (tutor.rating !== undefined && tutor.rating !== null) {
    return Number(tutor.rating);
  }
  if (tutor.reviews && tutor.reviews.length > 0) {
    const total = tutor.reviews.reduce((sum, r) => sum + Number(r.rating || 0), 0);
    return total / tutor.reviews.length;
  }
  return 0;
}

export function getTutorReviewCount(tutor: TutorProfile): number {
  return Number(tutor.totalReviews ?? tutor.reviewCount ?? tutor.reviews?.length ?? 0);
}

export function isTutorFeatured(tutor: TutorProfile): boolean {
  return Boolean(tutor.isFeatured ?? tutor.featured);
}

export function getTutorAvailability(tutor: TutorProfile): AvailabilitySlot[] {
  return tutor.availability ?? tutor.availabilitySlots ?? [];
}

export function getAvatarUrl(entity?: { avatar?: string | null; image?: string | null } | null): string | undefined {
  const url = entity?.avatar || entity?.image;
  return url && url.trim().length > 0 ? url : undefined;
}

export function getTutorRouteId(tutor: TutorProfile): string {
  return tutor.userId || tutor.user?.id || tutor.id;
}
