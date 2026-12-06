"use client";

import * as React from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { RoleBadge, UserStatusBadge } from "@/components/shared/status-badge";
import { useAuth } from "@/hooks/use-auth";
import { adminApi, getErrorMessage } from "@/lib/api";
import { formatCurrency } from "@/lib/format";
import type { User } from "@/types";

export default function AdminOverviewPage() {
  const { user: currentUser } = useAuth();
  const queryClient = useQueryClient();
  const [toggleTarget, setToggleTarget] = React.useState<User | null>(null);

  const statsQuery = useQuery({
    queryKey: ["admin", "stats"],
    queryFn: async () => (await adminApi.getStats()).data,
  });

  const recentUsersQuery = useQuery({
    queryKey: ["admin", "users", "recent"],
    queryFn: async () => (await adminApi.getUsers({ page: 1, limit: 5 })).data ?? [],
  });

  const toggleStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: "ACTIVE" | "BANNED" }) =>
      adminApi.updateUserStatus(id, status),
    onSuccess: async (_, vars) => {
      toast.success(
        vars.status === "BANNED" ? "User has been banned." : "User has been reactivated."
      );
      setToggleTarget(null);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["admin", "users"] }),
        queryClient.invalidateQueries({ queryKey: ["admin", "stats"] }),
      ]);
    },
    onError: (err) => {
      toast.error(getErrorMessage(err, "Unable to update user status."));
    },
  });

  const stats = statsQuery.data;
  const recentUsers = recentUsersQuery.data ?? [];
  const confirmedPlusCompleted =
    (stats?.confirmedBookings ?? 0) + (stats?.completedBookings ?? 0);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-headline text-2xl sm:text-4xl font-bold text-on-surface">
          Admin Overview
        </h1>
        <p className="font-body text-sm text-on-surface-variant">
          Platform health, user breakdown, and gross booking volume.
        </p>
      </div>

      {/* Platform KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-4 shadow-xs flex flex-col gap-1">
          <span className="font-semibold text-xs text-on-surface-variant">
            Total Users
          </span>
          <span className="font-headline text-2xl font-bold text-on-surface tabular-nums">
            {statsQuery.isLoading ? "—" : (stats?.totalUsers ?? 0)}
          </span>
        </article>

        <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-4 shadow-xs flex flex-col gap-1">
          <span className="font-semibold text-xs text-on-surface-variant">
            Students
          </span>
          <span className="font-headline text-2xl font-bold text-on-surface tabular-nums">
            {statsQuery.isLoading ? "—" : (stats?.totalStudents ?? 0)}
          </span>
        </article>

        <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-4 shadow-xs flex flex-col gap-1">
          <span className="font-semibold text-xs text-on-surface-variant">Tutors</span>
          <span className="font-headline text-2xl font-bold text-on-surface tabular-nums">
            {statsQuery.isLoading ? "—" : (stats?.totalTutors ?? 0)}
          </span>
        </article>

        <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-4 shadow-xs flex flex-col gap-1">
          <span className="font-semibold text-xs text-on-surface-variant">
            Categories
          </span>
          <span className="font-headline text-2xl font-bold text-on-surface tabular-nums">
            {statsQuery.isLoading ? "—" : (stats?.totalCategories ?? 0)}
          </span>
        </article>

        <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-4 shadow-xs flex flex-col gap-1">
          <span className="font-semibold text-xs text-on-surface-variant">
            Confirmed / Done
          </span>
          <span className="font-headline text-2xl font-bold text-on-surface tabular-nums">
            {statsQuery.isLoading ? "—" : confirmedPlusCompleted}
          </span>
        </article>

        <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-4 shadow-xs flex flex-col gap-1">
          <span className="font-semibold text-xs text-on-surface-variant">
            Gross Value
          </span>
          <span className="font-headline text-2xl font-bold text-primary tabular-nums">
            {statsQuery.isLoading
              ? "—"
              : formatCurrency(stats?.grossBookingValue ?? 0)}
          </span>
        </article>
      </div>

      {/* Booking Status Breakdown */}
      {stats && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-4 flex items-center justify-between">
            <span className="font-semibold text-xs text-on-surface-variant">
              Confirmed Bookings
            </span>
            <span className="font-mono text-sm font-bold text-success tabular-nums">
              {stats.confirmedBookings}
            </span>
          </div>
          <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-4 flex items-center justify-between">
            <span className="font-semibold text-xs text-on-surface-variant">
              Completed Bookings
            </span>
            <span className="font-mono text-sm font-bold text-on-surface tabular-nums">
              {stats.completedBookings}
            </span>
          </div>
          <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-4 flex items-center justify-between">
            <span className="font-semibold text-xs text-on-surface-variant">
              Cancelled Bookings
            </span>
            <span className="font-mono text-sm font-bold text-error tabular-nums">
              {stats.cancelledBookings}
            </span>
          </div>
        </div>
      )}

      {/* Recent Users Preview */}
      <section className="w-full overflow-hidden bg-surface-container-lowest border border-outline-variant rounded-md shadow-xs">
        <div className="px-5 py-4 border-b border-outline-variant flex items-center justify-between gap-2">
          <h2 className="font-semibold text-base text-on-surface">Recent Accounts</h2>
          <Link
            href="/admin/users"
            className="inline-flex items-center gap-1 font-semibold text-xs text-primary hover:underline"
          >
            Manage all users
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
        </div>

        {recentUsersQuery.isLoading ? (
          <div className="p-6 space-y-3 animate-pulse">
            <div className="h-10 rounded bg-surface-container-low" />
            <div className="h-10 rounded bg-surface-container-low" />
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
                    User
                  </th>
                  <th
                    scope="col"
                    className="px-4 py-3 font-semibold text-xs text-on-surface-variant"
                  >
                    Role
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
                {recentUsers.map((account) => {
                  const isSelf = account.id === currentUser?.id;
                  const nextStatus =
                    account.status === "BANNED" ? "ACTIVE" : "BANNED";
                  return (
                    <tr key={account.id} className="hover:bg-surface-container-low/40">
                      <td className="px-4 py-3 font-body text-sm text-on-surface">
                        <span className="font-medium">{account.name}</span>{" "}
                        <span className="text-on-surface-variant">· {account.email}</span>
                      </td>
                      <td className="px-4 py-3">
                        <RoleBadge role={account.role} />
                      </td>
                      <td className="px-4 py-3">
                        <UserStatusBadge status={account.status} />
                      </td>
                      <td className="px-4 py-3 text-right">
                        {isSelf ? (
                          <span className="text-xs text-on-surface-variant">You</span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setToggleTarget(account)}
                            className={
                              nextStatus === "BANNED"
                                ? "px-3 py-1 rounded-lg bg-error-container text-on-error-container font-semibold text-xs hover:bg-error hover:text-on-error transition-colors"
                                : "px-3 py-1 rounded-lg bg-success-container text-on-success-container font-semibold text-xs hover:opacity-85 transition-opacity"
                            }
                          >
                            {nextStatus === "BANNED" ? "Ban" : "Unban"}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <ConfirmDialog
        open={Boolean(toggleTarget)}
        onOpenChange={(open) => {
          if (!open) setToggleTarget(null);
        }}
        title={
          toggleTarget?.status === "BANNED"
            ? `Unban ${toggleTarget?.name}?`
            : `Ban ${toggleTarget?.name}?`
        }
        description={
          toggleTarget?.status === "BANNED"
            ? "This user will regain access to their SkillBridge workspace."
            : "This user will be blocked from signing in and accessing SkillBridge workspaces."
        }
        confirmLabel={toggleTarget?.status === "BANNED" ? "Unban User" : "Ban User"}
        variant={toggleTarget?.status === "BANNED" ? "default" : "destructive"}
        isPending={toggleStatusMutation.isPending}
        onConfirm={() => {
          if (!toggleTarget) return;
          toggleStatusMutation.mutate({
            id: toggleTarget.id,
            status: toggleTarget.status === "BANNED" ? "ACTIVE" : "BANNED",
          });
        }}
      />
    </div>
  );
}
