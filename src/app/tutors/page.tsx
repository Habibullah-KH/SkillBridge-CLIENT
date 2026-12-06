"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { AlertCircle, Search, SearchX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/shared/empty-state";
import { PaginationControls } from "@/components/shared/pagination-controls";
import { PublicFooter } from "@/components/shared/public-footer";
import { PublicHeader } from "@/components/shared/public-header";
import { TutorCard, TutorCardSkeleton } from "@/components/shared/tutor-card";
import { getErrorMessage, publicApi } from "@/lib/api";
import type { SortByOption } from "@/types";

const LIMIT = 8;

function BrowseTutorsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [search, setSearch] = React.useState(searchParams.get("search") || "");
  const [debouncedSearch, setDebouncedSearch] = React.useState(
    searchParams.get("search") || ""
  );
  const [category, setCategory] = React.useState(searchParams.get("category") || "all");
  const [minPrice, setMinPrice] = React.useState(searchParams.get("minPrice") || "");
  const [maxPrice, setMaxPrice] = React.useState(searchParams.get("maxPrice") || "");
  const [minRating, setMinRating] = React.useState(searchParams.get("minRating") || "0");
  const [featuredOnly, setFeaturedOnly] = React.useState(
    searchParams.get("featured") === "true"
  );
  const [sortBy, setSortBy] = React.useState<SortByOption>(
    (searchParams.get("sortBy") as SortByOption) || "rating_desc"
  );
  const [page, setPage] = React.useState(
    Math.max(1, Number(searchParams.get("page") || "1") || 1)
  );

  // Debounce search input
  React.useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  // Sync URL query parameters
  React.useEffect(() => {
    const sp = new URLSearchParams();
    if (debouncedSearch) sp.set("search", debouncedSearch);
    if (category && category !== "all") sp.set("category", category);
    if (minPrice) sp.set("minPrice", minPrice);
    if (maxPrice) sp.set("maxPrice", maxPrice);
    if (minRating && minRating !== "0") sp.set("minRating", minRating);
    if (featuredOnly) sp.set("featured", "true");
    if (sortBy && sortBy !== "rating_desc") sp.set("sortBy", sortBy);
    if (page > 1) sp.set("page", String(page));

    const qs = sp.toString();
    router.replace(qs ? `/tutors?${qs}` : "/tutors", { scroll: false });
  }, [
    debouncedSearch,
    category,
    minPrice,
    maxPrice,
    minRating,
    featuredOnly,
    sortBy,
    page,
    router,
  ]);

  const categoriesQuery = useQuery({
    queryKey: ["categories"],
    queryFn: async () => (await publicApi.getCategories()).data ?? [],
  });

  const tutorsQuery = useQuery({
    queryKey: [
      "tutors",
      {
        search: debouncedSearch,
        category,
        minPrice,
        maxPrice,
        minRating,
        featuredOnly,
        sortBy,
        page,
      },
    ],
    queryFn: async () =>
      publicApi.getTutors({
        search: debouncedSearch || undefined,
        category: category !== "all" ? category : undefined,
        minPrice: minPrice !== "" ? Number(minPrice) : undefined,
        maxPrice: maxPrice !== "" ? Number(maxPrice) : undefined,
        minRating: Number(minRating) > 0 ? Number(minRating) : undefined,
        featured: featuredOnly ? true : undefined,
        sortBy,
        page,
        limit: LIMIT,
      }),
  });

  const categories = categoriesQuery.data ?? [];
  const tutors = tutorsQuery.data?.data ?? [];
  const meta = tutorsQuery.data?.meta;
  const total = meta?.total ?? tutors.length;
  const totalPages = meta?.totalPages ?? 1;

  function resetFilters() {
    setSearch("");
    setDebouncedSearch("");
    setCategory("all");
    setMinPrice("");
    setMaxPrice("");
    setMinRating("0");
    setFeaturedOnly(false);
    setSortBy("rating_desc");
    setPage(1);
  }

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      <PublicHeader />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div className="flex flex-col gap-1">
            <h1 className="font-headline text-2xl sm:text-4xl font-bold text-on-surface">
              Browse Tutors
            </h1>
            <p className="font-body text-sm text-on-surface-variant">
              Compare verified tutors by subject, hourly rate, and student rating.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Filter Sidebar */}
          <aside className="lg:col-span-3 bg-surface-container-lowest border border-outline-variant rounded-md p-5 shadow-xs flex flex-col gap-5">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-base text-on-surface">Filters</h2>
              <button
                type="button"
                onClick={resetFilters}
                className="font-semibold text-xs text-primary hover:underline"
              >
                Clear filters
              </button>
            </div>

            <label className="flex flex-col gap-1.5">
              <span className="font-semibold text-xs text-on-surface">Search</span>
              <div className="relative flex items-center">
                <Search
                  className="size-4 text-outline absolute left-3 pointer-events-none"
                  aria-hidden="true"
                />
                <Input
                  type="search"
                  placeholder="Name, headline, or subject..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-9 h-9 bg-surface-container-lowest"
                />
              </div>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-semibold text-xs text-on-surface">Category</span>
              <select
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value);
                  setPage(1);
                }}
                className="w-full h-9 px-3 rounded-lg bg-surface-container-lowest border border-outline-variant text-on-surface font-body text-sm focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none"
              >
                <option value="all">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.slug || cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </label>

            <div className="flex flex-col gap-1.5">
              <span className="font-semibold text-xs text-on-surface">
                Hourly Rate (USD)
              </span>
              <div className="grid grid-cols-2 gap-2">
                <Input
                  type="number"
                  min={0}
                  placeholder="Min $"
                  aria-label="Minimum hourly rate"
                  value={minPrice}
                  onChange={(e) => {
                    setMinPrice(e.target.value);
                    setPage(1);
                  }}
                  className="h-9 font-mono text-sm bg-surface-container-lowest"
                />
                <Input
                  type="number"
                  min={0}
                  placeholder="Max $"
                  aria-label="Maximum hourly rate"
                  value={maxPrice}
                  onChange={(e) => {
                    setMaxPrice(e.target.value);
                    setPage(1);
                  }}
                  className="h-9 font-mono text-sm bg-surface-container-lowest"
                />
              </div>
            </div>

            <label className="flex flex-col gap-1.5">
              <span className="font-semibold text-xs text-on-surface">
                Minimum Rating
              </span>
              <select
                value={minRating}
                onChange={(e) => {
                  setMinRating(e.target.value);
                  setPage(1);
                }}
                className="w-full h-9 px-3 rounded-lg bg-surface-container-lowest border border-outline-variant text-on-surface font-body text-sm focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none"
              >
                <option value="0">Any rating</option>
                <option value="4">4.0 stars &amp; up</option>
                <option value="4.5">4.5 stars &amp; up</option>
                <option value="4.8">4.8 stars &amp; up</option>
              </select>
            </label>

            <label className="flex items-center gap-2.5 cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={featuredOnly}
                onChange={(e) => {
                  setFeaturedOnly(e.target.checked);
                  setPage(1);
                }}
                className="size-4 rounded border-outline-variant text-primary focus:ring-primary"
              />
              <span className="font-semibold text-xs text-on-surface">
                Featured tutors only
              </span>
            </label>
          </aside>

          {/* Results Column */}
          <div className="lg:col-span-9 flex flex-col gap-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-surface-container-lowest border border-outline-variant rounded-md px-4 py-3">
              <p className="font-body text-sm text-on-surface-variant tabular-nums">
                Showing <strong className="text-on-surface">{tutors.length}</strong> of{" "}
                <strong className="text-on-surface">{total}</strong> tutors
              </p>

              <div className="flex items-center gap-2">
                <label
                  htmlFor="sort-select"
                  className="font-semibold text-xs text-on-surface-variant"
                >
                  Sort by:
                </label>
                <select
                  id="sort-select"
                  value={sortBy}
                  onChange={(e) => {
                    setSortBy(e.target.value as SortByOption);
                    setPage(1);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-surface-container-lowest border border-outline-variant text-on-surface font-body text-sm focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none"
                >
                  <option value="rating_desc">Highest Rated</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                  <option value="newest">Newest</option>
                </select>
              </div>
            </div>

            {tutorsQuery.isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {Array.from({ length: 4 }).map((_, i) => (
                  <TutorCardSkeleton key={i} />
                ))}
              </div>
            ) : tutorsQuery.isError ? (
              <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-8 text-center flex flex-col items-center gap-3">
                <span className="size-12 rounded-full bg-error-container text-on-error-container flex items-center justify-center">
                  <AlertCircle className="size-6" aria-hidden="true" />
                </span>
                <h2 className="font-headline text-lg font-semibold text-on-surface">
                  Could not load tutors
                </h2>
                <p className="font-body text-sm text-on-surface-variant max-w-md">
                  {getErrorMessage(tutorsQuery.error)}
                </p>
                <Button type="button" onClick={() => void tutorsQuery.refetch()}>
                  Try Again
                </Button>
              </div>
            ) : tutors.length === 0 ? (
              <EmptyState
                icon={SearchX}
                title="No tutors match your filters"
                description="Try widening your hourly rate range or clearing the subject filter to see all available tutors."
                actionLabel="Reset All Filters"
                onAction={resetFilters}
              />
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-stretch">
                  {tutors.map((tutor) => (
                    <TutorCard key={tutor.id} tutor={tutor} />
                  ))}
                </div>

                <PaginationControls
                  page={page}
                  totalPages={totalPages}
                  onPageChange={(nextPage) => setPage(nextPage)}
                />
              </>
            )}
          </div>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}

export default function BrowseTutorsPage() {
  return (
    <React.Suspense
      fallback={
        <div className="min-h-screen flex flex-col bg-surface">
          <div className="h-16 bg-surface-container-lowest border-b border-outline-variant" />
          <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 grid grid-cols-1 md:grid-cols-2 gap-6">
            <TutorCardSkeleton />
            <TutorCardSkeleton />
          </div>
        </div>
      }
    >
      <BrowseTutorsContent />
    </React.Suspense>
  );
}
