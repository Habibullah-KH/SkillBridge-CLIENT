import Link from "next/link";
import { Star } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { FeaturedBadge, VerifiedBadge } from "@/components/shared/status-badge";
import {
  formatCurrency,
  getAvatarUrl,
  getInitials,
  getTutorRating,
  getTutorReviewCount,
  getTutorRouteId,
  isTutorFeatured,
} from "@/lib/format";
import type { TutorProfile } from "@/types";

export function TutorCard({ tutor }: { tutor: TutorProfile }) {
  const name = tutor.user?.name || "SkillBridge Tutor";
  const avatarUrl = getAvatarUrl(tutor.user);
  const categoryName = tutor.category?.name || "Tutoring";
  const rating = getTutorRating(tutor);
  const reviewCount = getTutorReviewCount(tutor);
  const featured = isTutorFeatured(tutor);

  return (
    <article className="h-full bg-surface-container-lowest border border-outline-variant rounded-md p-6 shadow-xs flex flex-col justify-between gap-4 hover:border-primary/40 transition-colors duration-150">
      <div className="flex flex-col gap-3.5">
        <header className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Avatar className="size-12 border border-outline-variant shrink-0">
              {avatarUrl && <AvatarImage src={avatarUrl} alt={name} />}
              <AvatarFallback className="bg-primary-container text-on-primary-container font-semibold text-sm">
                {getInitials(name)}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <h3 className="font-headline text-lg font-semibold text-on-surface truncate">
                {name}
              </h3>
              <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-primary-container text-on-primary-container font-semibold text-xs">
                {categoryName}
              </span>
            </div>
          </div>
          {featured ? <FeaturedBadge /> : <VerifiedBadge />}
        </header>

        <p className="font-body text-sm text-on-surface-variant text-pretty line-clamp-2">
          {tutor.headline || tutor.bio}
        </p>

        {tutor.subjects && tutor.subjects.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {tutor.subjects.slice(0, 4).map((subject) => (
              <span
                key={subject}
                className="px-2.5 py-1 rounded-full bg-surface-container-low text-on-surface-variant font-semibold text-xs"
              >
                {subject}
              </span>
            ))}
          </div>
        )}
      </div>

      <footer className="pt-4 border-t border-outline-variant flex items-center justify-between gap-3">
        <div className="flex flex-col">
          <span className="font-body text-xs text-on-surface tabular-nums flex items-center gap-1">
            <Star className="size-4 fill-star text-star" aria-hidden="true" />
            <strong>{rating > 0 ? rating.toFixed(1) : "New"}</strong>
            <span className="text-on-surface-variant">
              ({reviewCount} {reviewCount === 1 ? "review" : "reviews"})
            </span>
          </span>
          <span className="font-mono text-sm font-medium text-on-surface tabular-nums">
            {formatCurrency(tutor.hourlyRate)}/hr
          </span>
        </div>

        <Link
          href={`/tutors/${getTutorRouteId(tutor)}`}
          className="inline-flex items-center justify-center px-4 py-2 rounded-lg bg-primary text-on-primary font-semibold text-sm hover:bg-primary/90 transition-colors"
        >
          View Profile
        </Link>
      </footer>
    </article>
  );
}

export function TutorCardSkeleton() {
  return (
    <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-6 flex flex-col gap-4 animate-pulse">
      <div className="flex items-center gap-3">
        <div className="size-12 rounded-full bg-surface-container" />
        <div className="flex-1 flex flex-col gap-2">
          <div className="h-4 w-36 rounded bg-surface-container" />
          <div className="h-3 w-24 rounded bg-surface-container-low" />
        </div>
      </div>
      <div className="h-4 w-full rounded bg-surface-container-low" />
      <div className="h-4 w-3/4 rounded bg-surface-container-low" />
      <div className="flex gap-1.5">
        <div className="h-6 w-16 rounded-full bg-surface-container-low" />
        <div className="h-6 w-20 rounded-full bg-surface-container-low" />
      </div>
      <div className="pt-4 border-t border-outline-variant flex items-center justify-between">
        <div className="h-5 w-20 rounded bg-surface-container" />
        <div className="h-9 w-28 rounded-lg bg-surface-container" />
      </div>
    </div>
  );
}
