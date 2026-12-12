"use client";

import * as React from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertTriangle, CalendarCheck2, Star } from "lucide-react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { PaginationControls } from "@/components/shared/pagination-controls";
import { BookingStatusBadge } from "@/components/shared/status-badge";
import { AUTH_QUERY_KEY, useAuth } from "@/hooks/use-auth";
import { bookingApi, getErrorMessage, publicApi } from "@/lib/api";
import {
  formatCurrency,
  formatCurrencyExact,
  formatSessionDate,
  getTutorRating,
} from "@/lib/format";
import type { Booking } from "@/types";

export default function TutorDashboardPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [page, setPage] = React.useState(1);
  const [completeTarget, setCompleteTarget] = React.useState<Booking | null>(null);

  const tutorProfileQuery = useQuery({
    queryKey: ["tutor", user?.id, "dashboard-profile"],
    queryFn: async () => {
      try {
        return (await publicApi.getTutorById(user!.id)).data;
      } catch {
        return null;
      }
    },
    enabled: Boolean(user?.id),
    retry: false,
  });

  const tutorProfile = tutorProfileQuery.data ?? user?.tutorProfile ?? null;
  const hasProfile = Boolean(tutorProfile);

  const bookingsQuery = useQuery({
    queryKey: ["bookings", "tutor", page],
    queryFn: async () => bookingApi.getMyBookings({ page, limit: 10 }),
    enabled: hasProfile,
    retry: false,
  });

  const completeMutation = useMutation({
    mutationFn: (bookingId: string) =>
      bookingApi.updateBookingStatus(bookingId, "COMPLETED"),
    onSuccess: async () => {
      toast.success("Session marked as completed.");
      setCompleteTarget(null);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["bookings"] }),
        queryClient.invalidateQueries({ queryKey: ["tutor"] }),
        queryClient.invalidateQueries({ queryKey: AUTH_QUERY_KEY }),
      ]);
    },
    onError: (err) => {
      toast.error(getErrorMessage(err, "Unable to update booking status."));
    },
  });

  const bookings = bookingsQuery.data?.data ?? [];
  const meta = bookingsQuery.data?.meta;

  const completedBookings = bookings.filter((b) => b.status === "COMPLETED");
  const upcomingBookings = bookings.filter((b) => b.status === "CONFIRMED");
  const totalSessions = meta?.total ?? bookings.length;
  const totalEarnings = completedBookings.reduce(
    (sum, b) => sum + Number(b.totalPrice || 0),
    0
  );
  const averageRating = tutorProfile ? getTutorRating(tutorProfile) : 0;
  const isMetricsLoading = tutorProfileQuery.isLoading || (hasProfile && bookingsQuery.isLoading);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-headline text-2xl sm:text-4xl font-bold text-on-surface">
          Tutor Dashboard
        </h1>
        <p className="font-body text-sm text-on-surface-variant">
          Track teaching sessions, earnings, and student ratings.
        </p>
      </div>

      {!tutorProfileQuery.isLoading && !hasProfile && (
        <div className="bg-warning-container border border-warning/30 rounded-md p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <AlertTriangle
              className="size-5 text-warning shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div>
              <p className="font-semibold text-sm text-on-warning-container">
                Complete your tutor profile to start accepting bookings
              </p>
              <p className="font-body text-xs text-on-warning-container/90">
                Select a category, set your hourly rate, add subjects, and publish weekly
                availability slots.
              </p>
            </div>
          </div>
          <Link
            href="/tutor/profile"
            className="px-4 py-2 rounded-lg bg-primary text-on-primary font-semibold text-xs shrink-0 self-start sm:self-auto"
          >
            Set Up Profile
          </Link>
        </div>
      )}

      {/* 5 KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-4 shadow-xs flex flex-col gap-1.5">
          <span className="font-semibold text-xs text-on-surface-variant">
            Total Sessions
          </span>
          <span className="font-headline text-2xl font-bold text-on-surface tabular-nums">
            {isMetricsLoading ? "—" : totalSessions}
          </span>
        </article>

        <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-4 shadow-xs flex flex-col gap-1.5">
          <span className="font-semibold text-xs text-on-surface-variant">
            Completed
          </span>
          <span className="font-headline text-2xl font-bold text-on-surface tabular-nums">
            {isMetricsLoading ? "—" : completedBookings.length}
          </span>
        </article>

        <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-4 shadow-xs flex flex-col gap-1.5">
          <span className="font-semibold text-xs text-on-surface-variant">
            Upcoming
          </span>
          <span className="font-headline text-2xl font-bold text-primary tabular-nums">
            {isMetricsLoading ? "—" : upcomingBookings.length}
          </span>
        </article>

        <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-4 shadow-xs flex flex-col gap-1.5">
          <span className="font-semibold text-xs text-on-surface-variant">
            Total Earnings
          </span>
          <span className="font-headline text-2xl font-bold text-on-surface tabular-nums">
            {isMetricsLoading ? "—" : formatCurrency(totalEarnings)}
          </span>
        </article>

        <article className="col-span-2 sm:col-span-1 bg-surface-container-lowest border border-outline-variant rounded-md p-4 shadow-xs flex flex-col gap-1.5">
          <span className="font-semibold text-xs text-on-surface-variant">
            Average Rating
          </span>
          <span className="font-headline text-2xl font-bold text-on-surface tabular-nums flex items-center gap-1">
            {tutorProfileQuery.isLoading
              ? "—"
              : averageRating > 0
                ? averageRating.toFixed(1)
                : "New"}
            <Star className="size-5 fill-star text-star" aria-hidden="true" />
          </span>
        </article>
      </div>

      {/* Teaching Bookings Table */}
      <section className="w-full overflow-hidden bg-surface-container-lowest border border-outline-variant rounded-md shadow-xs">
        <div className="px-5 py-4 border-b border-outline-variant flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h2 className="font-semibold text-base text-on-surface">
            Teaching Bookings
          </h2>
          <span className="font-body text-xs text-on-surface-variant">
            Mark sessions completed once taught
          </span>
        </div>

        {bookingsQuery.isLoading ? (
          <div className="p-6 space-y-3 animate-pulse">
            <div className="h-10 rounded bg-surface-container-low" />
            <div className="h-12 rounded bg-surface-container-low" />
          </div>
        ) : bookings.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={CalendarCheck2}
              title="No teaching sessions yet"
              description="Make sure your tutor profile and weekly availability slots are published so students can book sessions with you."
              actionLabel={hasProfile ? "Manage Availability" : "Complete Tutor Profile"}
              actionHref={hasProfile ? "/tutor/availability" : "/tutor/profile"}
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-outline-variant bg-surface-container-low/60">
                  <th
                    scope="col"
                    className="px-4 py-3 font-semibold text-xs text-on-surface-variant"
                  >
                    Student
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
                    Schedule
                  </th>
                  <th
                    scope="col"
                    className="px-4 py-3 font-semibold text-xs text-on-surface-variant"
                  >
                    Earnings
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
                {bookings.map((booking) => (
                  <tr key={booking.id} className="hover:bg-surface-container-low/40">
                    <td className="px-4 py-3.5 font-medium text-sm text-on-surface">
                      {booking.student?.name || "Student"}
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
                      {booking.status === "CONFIRMED" ? (
                        <button
                          type="button"
                          onClick={() => setCompleteTarget(booking)}
                          className="px-3 py-1.5 rounded-lg bg-primary text-on-primary font-semibold text-xs hover:bg-primary/90 transition-colors"
                        >
                          Mark Completed
                        </button>
                      ) : booking.status === "COMPLETED" ? (
                        <span className="font-body text-xs text-on-surface-variant">
                          Completed
                        </span>
                      ) : (
                        <span className="font-body text-xs text-on-surface-variant">
                          Cancelled
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {meta && (
        <PaginationControls
          page={page}
          totalPages={meta.totalPages}
          onPageChange={setPage}
        />
      )}

      <ConfirmDialog
        open={Boolean(completeTarget)}
        onOpenChange={(open) => {
          if (!open) setCompleteTarget(null);
        }}
        title="Mark session as completed?"
        description={
          completeTarget
            ? `Confirm that your ${completeTarget.subject} session with ${completeTarget.student?.name || "this student"} on ${formatSessionDate(completeTarget.sessionDate)} has been completed.`
            : ""
        }
        confirmLabel="Mark Completed"
        isPending={completeMutation.isPending}
        onConfirm={() => {
          if (completeTarget) completeMutation.mutate(completeTarget.id);
        }}
      />
    </div>
  );
}
