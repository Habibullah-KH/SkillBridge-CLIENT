"use client";

import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import { ReceiptText } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { PaginationControls } from "@/components/shared/pagination-controls";
import { BookingStatusBadge } from "@/components/shared/status-badge";
import { adminApi } from "@/lib/api";
import { formatCurrencyExact, formatSessionDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { BookingStatus } from "@/types";

type StatusFilter = "ALL" | BookingStatus;

export default function AdminBookingsPage() {
  const [statusFilter, setStatusFilter] = React.useState<StatusFilter>("ALL");
  const [page, setPage] = React.useState(1);

  const bookingsQuery = useQuery({
    queryKey: ["admin", "bookings", { statusFilter, page }],
    queryFn: async () =>
      adminApi.getBookings({
        status: statusFilter,
        page,
        limit: 12,
      }),
  });

  const bookings = bookingsQuery.data?.data ?? [];
  const meta = bookingsQuery.data?.meta;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-2xl sm:text-4xl font-bold text-on-surface">
            All Platform Bookings
          </h1>
          <p className="font-body text-sm text-on-surface-variant">
            Monitor confirmed, completed, and cancelled sessions across SkillBridge.
          </p>
        </div>
      </div>

      {/* Status Filter Pills */}
      <div
        className="flex flex-wrap items-center gap-2 border-b border-outline-variant pb-3"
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

      {bookingsQuery.isLoading ? (
        <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-6 space-y-3 animate-pulse">
          <div className="h-10 rounded bg-surface-container-low" />
          <div className="h-12 rounded bg-surface-container-low" />
          <div className="h-12 rounded bg-surface-container-low" />
        </div>
      ) : bookings.length === 0 ? (
        <EmptyState
          icon={ReceiptText}
          title="No bookings found"
          description="There are no platform bookings matching the selected status filter."
          actionLabel={statusFilter !== "ALL" ? "Show All Bookings" : undefined}
          onAction={
            statusFilter !== "ALL"
              ? () => {
                  setStatusFilter("ALL");
                  setPage(1);
                }
              : undefined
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
                  Booking ID
                </th>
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
                  Schedule
                </th>
                <th
                  scope="col"
                  className="px-4 py-3 font-semibold text-xs text-on-surface-variant"
                >
                  Amount
                </th>
                <th
                  scope="col"
                  className="px-4 py-3 font-semibold text-xs text-on-surface-variant"
                >
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {bookings.map((booking) => (
                <tr key={booking.id} className="hover:bg-surface-container-low/40">
                  <td className="px-4 py-3.5 font-mono text-xs text-on-surface-variant">
                    {booking.id.slice(0, 8)}
                  </td>
                  <td className="px-4 py-3.5 font-body text-sm text-on-surface">
                    {booking.student?.name || "Student"}
                  </td>
                  <td className="px-4 py-3.5 font-body text-sm text-on-surface">
                    {booking.tutor?.user?.name || "Tutor"}
                  </td>
                  <td className="px-4 py-3.5 font-body text-sm text-on-surface-variant">
                    {booking.subject}
                  </td>
                  <td className="px-4 py-3.5 font-mono text-xs text-on-surface-variant tabular-nums whitespace-nowrap">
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

      {meta && (
        <PaginationControls
          page={page}
          totalPages={meta.totalPages}
          onPageChange={setPage}
        />
      )}
    </div>
  );
}
