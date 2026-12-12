"use client";

import * as React from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { GraduationCap, Search, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { PaginationControls } from "@/components/shared/pagination-controls";
import { FeaturedBadge, VerifiedBadge } from "@/components/shared/status-badge";
import { adminApi, getErrorMessage, publicApi } from "@/lib/api";
import {
  formatCurrency,
  getTutorRating,
  getTutorRouteId,
  isTutorFeatured,
} from "@/lib/format";
import type { TutorProfile } from "@/types";

export default function AdminTutorsModerationPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = React.useState("");
  const [debouncedSearch, setDebouncedSearch] = React.useState("");
  const [page, setPage] = React.useState(1);
  const [deleteTarget, setDeleteTarget] = React.useState<TutorProfile | null>(null);

  React.useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(t);
  }, [search]);

  const tutorsQuery = useQuery({
    queryKey: ["admin", "tutors", { search: debouncedSearch, page }],
    queryFn: async () =>
      publicApi.getTutors({
        search: debouncedSearch || undefined,
        page,
        limit: 12,
      }),
  });

  const featuredMutation = useMutation({
    mutationFn: ({ id, isFeatured }: { id: string; isFeatured: boolean }) =>
      adminApi.toggleTutorFeatured(id, isFeatured),
    onSuccess: async (_, vars) => {
      toast.success(
        vars.isFeatured
          ? "Tutor marked as featured."
          : "Tutor removed from featured showcase."
      );
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["admin", "tutors"] }),
        queryClient.invalidateQueries({ queryKey: ["tutors"] }),
      ]);
    },
    onError: (err) => {
      toast.error(
        getErrorMessage(err, "Featured toggle endpoint is unavailable on this server.")
      );
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => adminApi.deleteTutor(id),
    onSuccess: async () => {
      toast.success("Tutor profile removed.");
      setDeleteTarget(null);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["admin", "tutors"] }),
        queryClient.invalidateQueries({ queryKey: ["tutors"] }),
        queryClient.invalidateQueries({ queryKey: ["admin", "stats"] }),
      ]);
    },
    onError: (err) => {
      setDeleteTarget(null);
      toast.error(getErrorMessage(err, "Unable to remove tutor profile."));
    },
  });

  const tutors = tutorsQuery.data?.data ?? [];
  const meta = tutorsQuery.data?.meta;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-2xl sm:text-4xl font-bold text-on-surface">
            Tutors Moderation
          </h1>
          <p className="font-body text-sm text-on-surface-variant">
            Promote top tutors to the featured showcase or moderate tutor listings.
          </p>
        </div>

        <div className="relative flex items-center">
          <Search
            className="size-4 text-outline absolute left-3 pointer-events-none"
            aria-hidden="true"
          />
          <Input
            type="search"
            placeholder="Search tutors..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 h-9 w-64 bg-surface-container-lowest"
          />
        </div>
      </div>

      {tutorsQuery.isLoading ? (
        <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-6 space-y-3 animate-pulse">
          <div className="h-10 rounded bg-surface-container-low" />
          <div className="h-12 rounded bg-surface-container-low" />
        </div>
      ) : tutors.length === 0 ? (
        <EmptyState
          icon={GraduationCap}
          title="No tutor profiles found"
          description="No tutor profiles matched your search query."
          actionLabel={search ? "Clear Search" : undefined}
          onAction={
            search
              ? () => {
                  setSearch("");
                  setDebouncedSearch("");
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
                  Tutor
                </th>
                <th
                  scope="col"
                  className="px-4 py-3 font-semibold text-xs text-on-surface-variant"
                >
                  Category
                </th>
                <th
                  scope="col"
                  className="px-4 py-3 font-semibold text-xs text-on-surface-variant"
                >
                  Rate &amp; Rating
                </th>
                <th
                  scope="col"
                  className="px-4 py-3 font-semibold text-xs text-on-surface-variant"
                >
                  Showcase
                </th>
                <th
                  scope="col"
                  className="px-4 py-3 font-semibold text-xs text-on-surface-variant text-right"
                >
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {tutors.map((tutor) => {
                const featured = isTutorFeatured(tutor);
                const rating = getTutorRating(tutor);
                return (
                  <tr key={tutor.id} className="hover:bg-surface-container-low/40">
                    <td className="px-4 py-3.5">
                      <Link
                        href={`/tutors/${getTutorRouteId(tutor)}`}
                        className="font-medium text-sm text-on-surface hover:text-primary"
                      >
                        {tutor.user?.name || "Tutor"}
                      </Link>
                      <p className="font-body text-xs text-on-surface-variant truncate max-w-xs">
                        {tutor.headline}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 font-body text-sm text-on-surface-variant">
                      {tutor.category?.name || "—"}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs text-on-surface tabular-nums">
                      {formatCurrency(tutor.hourlyRate)}/hr ·{" "}
                      {rating > 0 ? `${rating.toFixed(1)} ★` : "New"}
                    </td>
                    <td className="px-4 py-3.5">
                      {featured ? <FeaturedBadge /> : <VerifiedBadge />}
                    </td>
                    <td className="px-4 py-3.5 text-right whitespace-nowrap space-x-2">
                      <button
                        type="button"
                        disabled={featuredMutation.isPending}
                        onClick={() =>
                          featuredMutation.mutate({
                            id: tutor.id,
                            isFeatured: !featured,
                          })
                        }
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-primary-container text-on-primary-container font-semibold text-xs hover:opacity-90 disabled:opacity-50"
                      >
                        <Star className="size-3.5" aria-hidden="true" />
                        {featured ? "Unfeature" : "Feature"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(tutor)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-error-container text-on-error-container font-semibold text-xs hover:bg-error hover:text-on-error transition-colors"
                      >
                        <Trash2 className="size-3.5" aria-hidden="true" />
                        Remove
                      </button>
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
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title={`Remove tutor profile for ${deleteTarget?.user?.name || "this tutor"}?`}
        description="This removes the public tutor profile from the marketplace."
        confirmLabel="Remove Profile"
        variant="destructive"
        isPending={deleteMutation.isPending}
        onConfirm={() => {
          if (deleteTarget) deleteMutation.mutate(deleteTarget.id);
        }}
      />
    </div>
  );
}
