"use client";

import * as React from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Search, Users } from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { PaginationControls } from "@/components/shared/pagination-controls";
import { RoleBadge, UserStatusBadge } from "@/components/shared/status-badge";
import { useAuth } from "@/hooks/use-auth";
import { adminApi, getErrorMessage } from "@/lib/api";
import type { User, UserRole, UserStatus } from "@/types";

export default function AdminUsersPage() {
  const { user: currentUser } = useAuth();
  const queryClient = useQueryClient();

  const [search, setSearch] = React.useState("");
  const [debouncedSearch, setDebouncedSearch] = React.useState("");
  const [roleFilter, setRoleFilter] = React.useState<UserRole | "ALL">("ALL");
  const [statusFilter, setStatusFilter] = React.useState<UserStatus | "ALL">("ALL");
  const [page, setPage] = React.useState(1);
  const [toggleTarget, setToggleTarget] = React.useState<User | null>(null);

  React.useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(t);
  }, [search]);

  const usersQuery = useQuery({
    queryKey: [
      "admin",
      "users",
      { search: debouncedSearch, roleFilter, statusFilter, page },
    ],
    queryFn: async () =>
      adminApi.getUsers({
        search: debouncedSearch || undefined,
        role: roleFilter,
        status: statusFilter,
        page,
        limit: 12,
      }),
  });

  const toggleStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: UserStatus }) =>
      adminApi.updateUserStatus(id, status),
    onSuccess: async (_, vars) => {
      toast.success(
        vars.status === "BANNED"
          ? "User account banned."
          : "User account reactivated."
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

  const users = usersQuery.data?.data ?? [];
  const meta = usersQuery.data?.meta;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-2xl sm:text-4xl font-bold text-on-surface">
            Users Management
          </h1>
          <p className="font-body text-sm text-on-surface-variant">
            Search platform accounts and manage active or banned statuses.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex items-center">
            <Search
              className="size-4 text-outline absolute left-3 pointer-events-none"
              aria-hidden="true"
            />
            <Input
              type="search"
              placeholder="Search name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 h-9 w-56 bg-surface-container-lowest"
            />
          </div>

          <select
            aria-label="Filter by role"
            value={roleFilter}
            onChange={(e) => {
              setRoleFilter(e.target.value as UserRole | "ALL");
              setPage(1);
            }}
            className="h-9 px-3 rounded-lg bg-surface-container-lowest border border-outline-variant font-body text-sm text-on-surface"
          >
            <option value="ALL">All Roles</option>
            <option value="STUDENT">Student</option>
            <option value="TUTOR">Tutor</option>
            <option value="ADMIN">Admin</option>
          </select>

          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as UserStatus | "ALL");
              setPage(1);
            }}
            className="h-9 px-3 rounded-lg bg-surface-container-lowest border border-outline-variant font-body text-sm text-on-surface"
          >
            <option value="ALL">All Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="BANNED">Banned</option>
          </select>
        </div>
      </div>

      {usersQuery.isLoading ? (
        <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-6 space-y-3 animate-pulse">
          <div className="h-10 rounded bg-surface-container-low" />
          <div className="h-12 rounded bg-surface-container-low" />
          <div className="h-12 rounded bg-surface-container-low" />
        </div>
      ) : users.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No matching users"
          description="No accounts matched your current search or role/status filters."
          actionLabel="Clear Filters"
          onAction={() => {
            setSearch("");
            setDebouncedSearch("");
            setRoleFilter("ALL");
            setStatusFilter("ALL");
            setPage(1);
          }}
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
                  Name
                </th>
                <th
                  scope="col"
                  className="px-4 py-3 font-semibold text-xs text-on-surface-variant"
                >
                  Email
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
              {users.map((account) => {
                const isSelf = account.id === currentUser?.id;
                const nextStatus: UserStatus =
                  account.status === "BANNED" ? "ACTIVE" : "BANNED";
                return (
                  <tr key={account.id} className="hover:bg-surface-container-low/40">
                    <td className="px-4 py-3.5 font-medium text-sm text-on-surface">
                      {account.name}
                    </td>
                    <td className="px-4 py-3.5 font-body text-sm text-on-surface-variant">
                      {account.email}
                    </td>
                    <td className="px-4 py-3.5">
                      <RoleBadge role={account.role} />
                    </td>
                    <td className="px-4 py-3.5">
                      <UserStatusBadge status={account.status} />
                    </td>
                    <td className="px-4 py-3.5 text-right whitespace-nowrap">
                      {isSelf ? (
                        <span className="font-body text-xs text-on-surface-variant">
                          Current admin
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setToggleTarget(account)}
                          className={
                            nextStatus === "BANNED"
                              ? "px-3 py-1.5 rounded-lg bg-error-container text-on-error-container font-semibold text-xs hover:bg-error hover:text-on-error transition-colors"
                              : "px-3 py-1.5 rounded-lg bg-success-container text-on-success-container font-semibold text-xs hover:opacity-85 transition-opacity"
                          }
                        >
                          {nextStatus === "BANNED" ? "Ban User" : "Unban User"}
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

      {meta && (
        <PaginationControls
          page={page}
          totalPages={meta.totalPages}
          onPageChange={setPage}
        />
      )}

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
            : "This user will be blocked from signing in and performing protected actions."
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
