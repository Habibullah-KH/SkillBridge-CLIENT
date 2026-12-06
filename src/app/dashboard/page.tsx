"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, CalendarCheck, CalendarClock, Plus, Sparkles } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { BookingStatusBadge } from "@/components/shared/status-badge";
import { useAuth } from "@/hooks/use-auth";
import { bookingApi } from "@/lib/api";
import { formatCurrencyExact, formatSessionDate } from "@/lib/format";

export default function StudentOverviewPage() {
  const { user } = useAuth();

  const bookingsQuery = useQuery({
    queryKey: ["bookings", "student-overview"],
    queryFn: async () => (await bookingApi.getMyBookings({ limit: 50 })).data ?? [],
  });

  const bookings = bookingsQuery.data ?? [];
  const upcoming = bookings.filter((b) => b.status === "CONFIRMED");
  const completed = bookings.filter((b) => b.status === "COMPLETED");
  const unreviewedCount = completed.filter((b) => !b.review).length;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-2xl sm:text-4xl font-bold text-on-surface">
            Welcome back, {user?.name?.split(" ")[0] || "Student"}
          </h1>
          <p className="font-body text-sm text-on-surface-variant">
            Track upcoming tutoring sessions, review past lessons, and book new mentors.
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

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-5 shadow-xs flex flex-col gap-1.5">
          <span className="font-semibold text-xs text-on-surface-variant">
            Upcoming Sessions
          </span>
          <span className="font-headline text-2xl font-bold text-primary tabular-nums">
            {bookingsQuery.isLoading ? "—" : upcoming.length}
          </span>
        </article>
        <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-5 shadow-xs flex flex-col gap-1.5">
          <span className="font-semibold text-xs text-on-surface-variant">
            Completed Sessions
          </span>
          <span className="font-headline text-2xl font-bold text-on-surface tabular-nums">
            {bookingsQuery.isLoading ? "—" : completed.length}
          </span>
        </article>
        <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-5 shadow-xs flex flex-col gap-1.5">
          <span className="font-semibold text-xs text-on-surface-variant">
            Pending Reviews
          </span>
          <span className="font-headline text-2xl font-bold text-on-surface tabular-nums">
            {bookingsQuery.isLoading ? "—" : unreviewedCount}
          </span>
        </article>
      </div>

      {unreviewedCount > 0 && (
        <div className="bg-primary-container/60 border border-primary/20 rounded-md p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="size-9 rounded-lg bg-primary text-on-primary flex items-center justify-center shrink-0">
              <Sparkles className="size-4.5" aria-hidden="true" />
            </span>
            <div>
              <p className="font-semibold text-sm text-on-surface">
                You have {unreviewedCount} completed{" "}
                {unreviewedCount === 1 ? "session" : "sessions"} ready for feedback
              </p>
              <p className="font-body text-xs text-on-surface-variant">
                Leave a star rating to help other students discover great tutors.
              </p>
            </div>
          </div>
          <Link
            href="/dashboard/bookings?status=COMPLETED"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary text-on-primary font-semibold text-xs shrink-0 self-start sm:self-auto"
          >
            Leave Review
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
        </div>
      )}

      {/* Recent Activity */}
      <section className="bg-surface-container-lowest border border-outline-variant rounded-md shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-outline-variant flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <CalendarClock className="size-4.5 text-primary" aria-hidden="true" />
            <h2 className="font-semibold text-base text-on-surface">
              Recent &amp; Upcoming Sessions
            </h2>
          </div>
          <Link
            href="/dashboard/bookings"
            className="font-semibold text-xs text-primary hover:underline inline-flex items-center gap-1"
          >
            View all bookings
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
        </div>

        {bookingsQuery.isLoading ? (
          <div className="p-6 space-y-3 animate-pulse">
            <div className="h-10 rounded bg-surface-container-low" />
            <div className="h-10 rounded bg-surface-container-low" />
            <div className="h-10 rounded bg-surface-container-low" />
          </div>
        ) : bookings.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={CalendarCheck}
              title="No tutoring sessions booked yet"
              description="Find an expert tutor across Mathematics, Computer Science, Languages, and more to schedule your first 1-on-1 lesson."
              actionLabel="Browse Tutors"
              actionHref="/tutors"
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-outline-variant bg-surface-container-low/60">
                  <th className="px-4 py-3 font-semibold text-xs text-on-surface-variant">
                    Tutor
                  </th>
                  <th className="px-4 py-3 font-semibold text-xs text-on-surface-variant">
                    Subject
                  </th>
                  <th className="px-4 py-3 font-semibold text-xs text-on-surface-variant">
                    Date &amp; Time
                  </th>
                  <th className="px-4 py-3 font-semibold text-xs text-on-surface-variant">
                    Total
                  </th>
                  <th className="px-4 py-3 font-semibold text-xs text-on-surface-variant">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {bookings.slice(0, 5).map((booking) => (
                  <tr key={booking.id} className="hover:bg-surface-container-low/40">
                    <td className="px-4 py-3.5 font-medium text-sm text-on-surface">
                      {booking.tutor?.user?.name || "Tutor"}
                    </td>
                    <td className="px-4 py-3.5 font-body text-sm text-on-surface-variant">
                      {booking.subject}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs text-on-surface tabular-nums">
                      {formatSessionDate(booking.sessionDate)} · {booking.startTime}–
                      {booking.endTime}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs text-on-surface tabular-nums">
                      {formatCurrencyExact(booking.totalPrice)}
                    </td>
                    <td className="px-4 py-3.5">
                      <BookingStatusBadge status={booking.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
