"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CalendarX2, Loader2, Plus, Star } from "lucide-react";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { PaginationControls } from "@/components/shared/pagination-controls";
import { StarRatingInput } from "@/components/shared/star-rating";
import { BookingStatusBadge } from "@/components/shared/status-badge";
import { bookingApi, getErrorMessage, reviewApi } from "@/lib/api";
import {
  formatCurrencyExact,
  formatSessionDate,
  getAvatarUrl,
  getInitials,
} from "@/lib/format";
import { reviewSchema } from "@/lib/schemas";
import { cn } from "@/lib/utils";
import type { Booking, BookingStatus } from "@/types";

type StatusFilter = "ALL" | BookingStatus;
type TimeframeFilter = "all" | "upcoming" | "past";

function StudentBookingsContent() {
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();

  const initialStatus =
    (searchParams.get("status") as StatusFilter) || "ALL";

  const [statusFilter, setStatusFilter] = React.useState<StatusFilter>(
    ["ALL", "CONFIRMED", "COMPLETED", "CANCELLED"].includes(initialStatus)
      ? initialStatus
      : "ALL"
  );
  const [timeframe, setTimeframe] = React.useState<TimeframeFilter>("all");
  const [page, setPage] = React.useState(1);

  const [cancelTarget, setCancelTarget] = React.useState<Booking | null>(null);
  const [reviewTarget, setReviewTarget] = React.useState<Booking | null>(null);
  const [rating, setRating] = React.useState(5);
  const [comment, setComment] = React.useState("");
  const [reviewError, setReviewError] = React.useState<string | null>(null);

  const bookingsQuery = useQuery({
    queryKey: ["bookings", "student", { statusFilter, timeframe, page }],
    queryFn: async () =>
      bookingApi.getMyBookings({
        status: statusFilter,
        timeframe,
        page,
        limit: 10,
      }),
  });

  const cancelMutation = useMutation({
    mutationFn: (bookingId: string) =>
      bookingApi.updateBookingStatus(bookingId, "CANCELLED"),
    onSuccess: async () => {
      toast.success("Booking cancelled.");
      setCancelTarget(null);
      await queryClient.invalidateQueries({ queryKey: ["bookings"] });
    },
    onError: (err) => {
      toast.error(getErrorMessage(err, "Unable to cancel booking."));
    },
  });

  const reviewMutation = useMutation({
    mutationFn: reviewApi.createReview,
    onSuccess: async () => {
      toast.success("Thank you! Your review has been published.");
      setReviewTarget(null);
      setRating(5);
      setComment("");
      setReviewError(null);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["bookings"] }),
        queryClient.invalidateQueries({ queryKey: ["tutor"] }),
      ]);
    },
    onError: (err) => {
      const msg = getErrorMessage(err, "Unable to submit review.");
      setReviewError(msg);
      toast.error(msg);
    },
  });

  function openReviewModal(booking: Booking) {
    setReviewTarget(booking);
    setRating(5);
    setComment("");
    setReviewError(null);
  }

  function handleReviewSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!reviewTarget) return;
    setReviewError(null);

    const parsed = reviewSchema.safeParse({ rating, comment });
    if (!parsed.success) {
      setReviewError(parsed.error.issues[0]?.message || "Please enter a valid review.");
      return;
    }

    reviewMutation.mutate({
      bookingId: reviewTarget.id,
      rating: parsed.data.rating,
      comment: parsed.data.comment,
    });
  }

  const bookings = bookingsQuery.data?.data ?? [];
  const meta = bookingsQuery.data?.meta;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-2xl sm:text-4xl font-bold text-on-surface">
            My Sessions
          </h1>
          <p className="font-body text-sm text-on-surface-variant">
            Manage upcoming sessions, cancel if needed, and review completed lessons.
          </p>
        </div>

        <Link
          href="/tutors"
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-primary text-on-primary font-semibold text-sm hover:bg-primary/90 shadow-xs self-start"
        >
          <Plus className="size-4" aria-hidden="true" />
          Book New Session
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-outline-variant pb-3">
        <div
          className="flex flex-wrap items-center gap-2"
          role="tablist"
          aria-label="Booking status filter"
        >
          {(["ALL", "CONFIRMED", "COMPLETED", "CANCELLED"] as const).map((status) => {
            const active = statusFilter === status;
            return (
              <button
                key={status}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setStatusFilter(status);
                  setPage(1);
                }}
                className={cn(
                  "px-3.5 py-1.5 rounded-full font-semibold text-xs transition-colors",
                  active
                    ? "bg-primary text-on-primary"
                    : "bg-surface-container-low text-on-surface-variant hover:text-on-surface"
                )}
              >
                {status}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <label
            htmlFor="timeframe-select"
            className="font-semibold text-xs text-on-surface-variant"
          >
            Timeframe:
          </label>
          <select
            id="timeframe-select"
            value={timeframe}
            onChange={(e) => {
              setTimeframe(e.target.value as TimeframeFilter);
              setPage(1);
            }}
            className="px-3 py-1.5 rounded-lg bg-surface-container-lowest border border-outline-variant text-on-surface font-body text-xs focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none"
          >
            <option value="all">All dates</option>
            <option value="upcoming">Upcoming</option>
            <option value="past">Past</option>
          </select>
        </div>
      </div>

      {/* Bookings Table */}
      {bookingsQuery.isLoading ? (
        <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-6 space-y-3 animate-pulse">
          <div className="h-10 rounded bg-surface-container-low" />
          <div className="h-12 rounded bg-surface-container-low" />
          <div className="h-12 rounded bg-surface-container-low" />
        </div>
      ) : bookings.length === 0 ? (
        <EmptyState
          icon={CalendarX2}
          title="No bookings found"
          description={
            statusFilter !== "ALL" || timeframe !== "all"
              ? "No bookings match the selected filters. Try clearing filters or browsing tutors."
              : "You haven't booked any tutoring sessions yet."
          }
          actionLabel={
            statusFilter !== "ALL" || timeframe !== "all"
              ? "Clear Filters"
              : "Browse Tutors"
          }
          onAction={
            statusFilter !== "ALL" || timeframe !== "all"
              ? () => {
                  setStatusFilter("ALL");
                  setTimeframe("all");
                  setPage(1);
                }
              : undefined
          }
          actionHref={
            statusFilter === "ALL" && timeframe === "all" ? "/tutors" : undefined
          }
        />
      ) : (
        <div className="w-full overflow-x-auto bg-surface-container-lowest border border-outline-variant rounded-md shadow-xs">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-outline-variant bg-surface-container-low/60">
                <th
                  scope="col"
                  className="px-4 py-3 font-semibold text-xs text-on-surface-variant"
                >
                  Tutor
                </th>
                <th
                  scope="col"
                  className="px-4 py-3 font-semibold text-xs text-on-surface-variant"
                >
                  Subject
                </th>
                <th
                  scope="col"
                  className="px-4 py-3 font-semibold text-xs text-on-surface-variant"
                >
                  Date &amp; Time
                </th>
                <th
                  scope="col"
                  className="px-4 py-3 font-semibold text-xs text-on-surface-variant"
                >
                  Total
                </th>
                <th
                  scope="col"
                  className="px-4 py-3 font-semibold text-xs text-on-surface-variant"
                >
                  Status
                </th>
                <th
                  scope="col"
                  className="px-4 py-3 font-semibold text-xs text-on-surface-variant text-right"
                >
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {bookings.map((booking) => {
                const tutorName = booking.tutor?.user?.name || "Tutor";
                const avatarUrl = getAvatarUrl(booking.tutor?.user);
                const tutorRouteId =
                  booking.tutor?.userId ||
                  booking.tutor?.user?.id ||
                  booking.tutorId;
                return (
                  <tr key={booking.id} className="hover:bg-surface-container-low/40">
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <Avatar className="size-8 border border-outline-variant shrink-0">
                          {avatarUrl && <AvatarImage src={avatarUrl} alt={tutorName} />}
                          <AvatarFallback className="bg-primary-container text-on-primary-container text-xs font-semibold">
                            {getInitials(tutorName)}
                          </AvatarFallback>
                        </Avatar>
                        <Link
                          href={`/tutors/${tutorRouteId}`}
                          className="font-medium text-sm text-on-surface hover:text-primary"
                        >
                          {tutorName}
                        </Link>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 font-body text-sm text-on-surface-variant">
                      {booking.subject}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs text-on-surface tabular-nums whitespace-nowrap">
                      {formatSessionDate(booking.sessionDate)} · {booking.startTime}–
                      {booking.endTime}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs text-on-surface tabular-nums">
                      {formatCurrencyExact(booking.totalPrice)}
                    </td>
                    <td className="px-4 py-3.5">
                      <BookingStatusBadge status={booking.status} />
                    </td>
                    <td className="px-4 py-3.5 text-right whitespace-nowrap">
                      {booking.status === "CONFIRMED" && (
                        <button
                          type="button"
                          onClick={() => setCancelTarget(booking)}
                          className="px-3 py-1.5 rounded-lg bg-error-container text-on-error-container font-semibold text-xs hover:bg-error hover:text-on-error transition-colors"
                        >
                          Cancel
                        </button>
                      )}

                      {booking.status === "COMPLETED" && !booking.review && (
                        <button
                          type="button"
                          onClick={() => openReviewModal(booking)}
                          className="px-3 py-1.5 rounded-lg bg-primary text-on-primary font-semibold text-xs hover:bg-primary/90 transition-colors"
                        >
                          Leave Review
                        </button>
                      )}

                      {booking.status === "COMPLETED" && booking.review && (
                        <span className="inline-flex items-center gap-1 font-semibold text-xs text-on-surface-variant tabular-nums">
                          <Star
                            className="size-3.5 fill-star text-star"
                            aria-hidden="true"
                          />
                          Reviewed ({booking.review.rating}/5)
                        </span>
                      )}

                      {booking.status === "CANCELLED" && (
                        <Link
                          href={`/tutors/${tutorRouteId}`}
                          className="font-semibold text-xs text-primary hover:underline"
                        >
                          Rebook
                        </Link>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {meta && (
        <PaginationControls
          page={page}
          totalPages={meta.totalPages}
          onPageChange={setPage}
        />
      )}

      {/* Cancel Booking Confirmation */}
      <ConfirmDialog
        open={Boolean(cancelTarget)}
        onOpenChange={(open) => {
          if (!open) setCancelTarget(null);
        }}
        title="Cancel this session?"
        description={
          cancelTarget
            ? `Are you sure you want to cancel your ${cancelTarget.subject} session with ${cancelTarget.tutor?.user?.name || "this tutor"} on ${formatSessionDate(cancelTarget.sessionDate)}?`
            : ""
        }
        confirmLabel="Cancel Booking"
        cancelLabel="Keep Session"
        variant="destructive"
        isPending={cancelMutation.isPending}
        onConfirm={() => {
          if (cancelTarget) cancelMutation.mutate(cancelTarget.id);
        }}
      />

      {/* Leave Review Modal */}
      <Dialog
        open={Boolean(reviewTarget)}
        onOpenChange={(open) => {
          if (!open) setReviewTarget(null);
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-headline text-xl font-bold text-on-surface">
              Review {reviewTarget?.tutor?.user?.name || "Tutor"}
            </DialogTitle>
            <DialogDescription className="font-body text-sm text-on-surface-variant">
              {reviewTarget
                ? `Session: ${reviewTarget.subject} · ${formatSessionDate(reviewTarget.sessionDate)}`
                : ""}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleReviewSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <span className="font-semibold text-xs text-on-surface">
                Rating (1–5 stars)
              </span>
              <StarRatingInput value={rating} onChange={setRating} />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label
                htmlFor="review-comment"
                className="text-xs font-semibold text-on-surface"
              >
                Comment
              </Label>
              <Textarea
                id="review-comment"
                rows={3}
                placeholder="Share how the session helped you..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                className="bg-surface-container-lowest"
              />
            </div>

            {reviewError && (
              <p role="alert" className="text-xs text-error font-medium">
                {reviewError}
              </p>
            )}

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setReviewTarget(null)}
                disabled={reviewMutation.isPending}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={reviewMutation.isPending}>
                {reviewMutation.isPending && (
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                )}
                Submit Review
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default function StudentBookingsPage() {
  return (
    <React.Suspense
      fallback={
        <div className="h-72 animate-pulse rounded-md bg-surface-container-lowest border border-outline-variant" />
      }
    >
      <StudentBookingsContent />
    </React.Suspense>
  );
}
