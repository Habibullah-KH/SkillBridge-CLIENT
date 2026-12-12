"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  BadgeCheck,
  CalendarClock,
  CreditCard,
  GraduationCap,
  MessageSquareQuote,
  Search,
  Sparkles,
  Star,
  UserSearch,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { CategoryIcon } from "@/components/shared/category-icon";
import { EmptyState } from "@/components/shared/empty-state";
import { PublicFooter } from "@/components/shared/public-footer";
import { PublicHeader } from "@/components/shared/public-header";
import { TutorCard, TutorCardSkeleton } from "@/components/shared/tutor-card";
import { publicApi } from "@/lib/api";
import {
  formatCurrency,
  getAvatarUrl,
  getInitials,
  getTutorRating,
  getTutorRouteId,
} from "@/lib/format";
import { cn } from "@/lib/utils";

const POPULAR_TOPICS = ["Calculus", "Python", "Spanish", "Physics"];

export default function HomePage() {
  const router = useRouter();
  const [heroSearch, setHeroSearch] = React.useState("");
  const [journeyTab, setJourneyTab] = React.useState<"student" | "tutor">("student");

  const categoriesQuery = useQuery({
    queryKey: ["categories"],
    queryFn: async () => (await publicApi.getCategories()).data ?? [],
  });

  const featuredTutorsQuery = useQuery({
    queryKey: ["tutors", "featured"],
    queryFn: async () =>
      (await publicApi.getTutors({ featured: true, limit: 6 })).data ?? [],
  });

  const categories = categoriesQuery.data ?? [];
  const featuredTutors = featuredTutorsQuery.data ?? [];
  const spotlightTutor = featuredTutors[0];

  function handleHeroSearch(e: React.FormEvent) {
    e.preventDefault();
    const q = heroSearch.trim();
    router.push(q ? `/tutors?search=${encodeURIComponent(q)}` : "/tutors");
  }

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      <PublicHeader />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="bg-surface-container-lowest border-b border-outline-variant">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-7 flex flex-col gap-6">
              <div className="inline-flex items-center gap-2 self-start px-3 py-1 rounded-full bg-primary-container text-on-primary-container">
                <span className="size-2 rounded-full bg-primary" aria-hidden="true" />
                <span className="font-semibold text-xs">
                  Vetted 1-on-1 tutors available this week
                </span>
              </div>

              <h1 className="font-headline text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-on-surface text-balance leading-tight">
                Connect with Expert Tutors, Learn Anything
              </h1>

              <p className="font-body text-base text-on-surface-variant max-w-prose text-pretty">
                Book personalized 1-on-1 sessions with verified university educators,
                software engineers, and language specialists. Transparent hourly rates,
                instant scheduling, and real student reviews.
              </p>

              {/* Hero Search Bar */}
              <form
                onSubmit={handleHeroSearch}
                className="bg-surface-container-lowest border border-outline-variant rounded-xl p-2 shadow-xs flex flex-col sm:flex-row items-stretch sm:items-center gap-2 max-w-2xl focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/15"
              >
                <div className="relative flex-1 flex items-center">
                  <Search
                    className="size-5 text-outline absolute left-3 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    aria-label="Search subject or keyword"
                    value={heroSearch}
                    onChange={(e) => setHeroSearch(e.target.value)}
                    placeholder="What do you want to learn? (e.g. Calculus, Python, Spanish)"
                    className="w-full pl-10 pr-3 py-2.5 rounded-lg border-0 bg-transparent text-on-surface placeholder:text-outline font-body text-sm focus:outline-none"
                  />
                </div>
                <Button type="submit" className="h-10 px-5 font-semibold shrink-0">
                  Find a Tutor
                </Button>
              </form>

              {/* Quick-Pick Pills */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-body text-xs text-on-surface-variant">
                  Popular:
                </span>
                {(categories.length > 0
                  ? categories.slice(0, 4).map((c) => ({
                      label: c.name,
                      href: `/tutors?category=${encodeURIComponent(c.slug || c.id)}`,
                    }))
                  : POPULAR_TOPICS.map((topic) => ({
                      label: topic,
                      href: `/tutors?search=${encodeURIComponent(topic)}`,
                    }))
                ).map((item, idx) => (
                  <Link
                    key={item.label}
                    href={item.href}
                    className={cn(
                      "px-3 py-1 rounded-full font-semibold text-xs transition-colors",
                      idx === 0
                        ? "bg-primary-container text-on-primary-container hover:opacity-90"
                        : "bg-surface-container-low text-on-surface-variant hover:bg-primary-container hover:text-on-primary-container"
                    )}
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>

            {/* Right Showcase Card */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl overflow-hidden border border-outline-variant shadow-sm bg-surface-container-low">
                <div className="p-6 sm:p-8 bg-gradient-to-br from-primary-container via-surface-container-lowest to-secondary-container/40 flex flex-col gap-5">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface-container-lowest border border-outline-variant text-xs font-semibold text-primary">
                      <Sparkles className="size-3.5" aria-hidden="true" />
                      1-on-1 Live Mentorship
                    </span>
                    <span className="font-mono text-xs font-medium text-on-surface-variant">
                      Instant Booking
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-4 shadow-xs">
                      <p className="font-body text-xs text-on-surface-variant">
                        Categories
                      </p>
                      <p className="font-headline text-2xl font-bold text-on-surface tabular-nums mt-1">
                        {categories.length > 0 ? categories.length : "6+"}
                      </p>
                    </div>
                    <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-4 shadow-xs">
                      <p className="font-body text-xs text-on-surface-variant">
                        Avg. Rating
                      </p>
                      <p className="font-headline text-2xl font-bold text-on-surface tabular-nums mt-1 flex items-center gap-1">
                        4.9
                        <Star className="size-5 fill-star text-star" aria-hidden="true" />
                      </p>
                    </div>
                  </div>

                  <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-4 flex flex-col gap-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-on-surface">
                        Weekly Schedule Match
                      </span>
                      <span className="font-mono text-success font-semibold">
                        CONFIRMED
                      </span>
                    </div>
                    <p className="font-body text-xs text-on-surface-variant">
                      Pick open tutor slots, preview your exact session rate, and leave
                      verified reviews after each lesson.
                    </p>
                  </div>
                </div>

                <div className="p-4 bg-surface-container-lowest border-t border-outline-variant flex items-center justify-between gap-4">
                  {spotlightTutor ? (
                    <>
                      <div className="flex items-center gap-3 min-w-0">
                        <Avatar className="size-10 border border-outline-variant">
                          {getAvatarUrl(spotlightTutor.user) && (
                            <AvatarImage
                              src={getAvatarUrl(spotlightTutor.user)}
                              alt={spotlightTutor.user?.name || "Featured Tutor"}
                            />
                          )}
                          <AvatarFallback className="bg-primary-container text-on-primary-container font-semibold text-xs">
                            {getInitials(spotlightTutor.user?.name)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="min-w-0">
                          <p className="font-semibold text-sm text-on-surface truncate">
                            {spotlightTutor.user?.name || "Featured Tutor"}
                          </p>
                          <p className="font-body text-xs text-on-surface-variant truncate tabular-nums">
                            {spotlightTutor.category?.name || "Specialist"} ·{" "}
                            {getTutorRating(spotlightTutor) > 0
                              ? `${getTutorRating(spotlightTutor).toFixed(1)} ★`
                              : formatCurrency(spotlightTutor.hourlyRate) + "/hr"}
                          </p>
                        </div>
                      </div>
                      <Link
                        href={`/tutors/${getTutorRouteId(spotlightTutor)}`}
                        className="px-2.5 py-1 rounded-full bg-success-container text-on-success-container font-semibold text-xs shrink-0 hover:opacity-90"
                      >
                        View Tutor
                      </Link>
                    </>
                  ) : (
                    <>
                      <div className="flex items-center gap-3">
                        <span className="size-10 rounded-full bg-primary-container text-primary flex items-center justify-center">
                          <GraduationCap className="size-5" aria-hidden="true" />
                        </span>
                        <div>
                          <p className="font-semibold text-sm text-on-surface">
                            Verified Educators
                          </p>
                          <p className="font-body text-xs text-on-surface-variant">
                            Transparent hourly rates &amp; live availability
                          </p>
                        </div>
                      </div>
                      <Link
                        href="/tutors"
                        className="px-2.5 py-1 rounded-full bg-success-container text-on-success-container font-semibold text-xs shrink-0"
                      >
                        Explore
                      </Link>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Subject Categories Grid */}
        <section
          id="categories"
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div className="flex flex-col gap-1.5">
              <h2 className="font-headline text-2xl sm:text-4xl font-bold text-on-surface">
                Explore Subject Categories
              </h2>
              <p className="font-body text-sm text-on-surface-variant">
                Filter by discipline to match with specialists ready to teach at your pace.
              </p>
            </div>
            <Link
              href="/tutors"
              className="inline-flex items-center gap-1.5 font-semibold text-sm text-primary hover:underline"
            >
              View all subjects
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>

          {categoriesQuery.isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="bg-surface-container-lowest border border-outline-variant rounded-md p-6 h-36 animate-pulse flex flex-col gap-3"
                >
                  <div className="size-10 rounded-lg bg-surface-container" />
                  <div className="h-4 w-32 rounded bg-surface-container" />
                  <div className="h-3 w-full rounded bg-surface-container-low" />
                </div>
              ))}
            </div>
          ) : categories.length === 0 ? (
            <EmptyState
              icon={Search}
              title="Categories are being updated"
              description="Browse all available tutors directly while subject categories finish syncing."
              actionLabel="Browse Tutors"
              actionHref="/tutors"
            />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 items-stretch">
              {categories.map((category) => {
                const count =
                  category.tutorCount ??
                  category._count?.tutors ??
                  category._count?.tutorProfiles;
                return (
                  <Link
                    key={category.id}
                    href={`/tutors?category=${encodeURIComponent(category.slug || category.id)}`}
                    className="h-full bg-surface-container-lowest border border-outline-variant rounded-md p-6 shadow-xs flex flex-col gap-3 hover:border-primary transition-colors duration-150"
                  >
                    <header className="flex items-center justify-between gap-2">
                      <span className="size-10 rounded-lg bg-primary-container text-primary flex items-center justify-center">
                        <CategoryIcon
                          icon={category.icon}
                          slug={category.slug}
                          className="size-5"
                        />
                      </span>
                      {typeof count === "number" && (
                        <span className="font-semibold text-xs text-primary tabular-nums">
                          {count} {count === 1 ? "tutor" : "tutors"}
                        </span>
                      )}
                    </header>
                    <div>
                      <h3 className="font-semibold text-base text-on-surface mb-1">
                        {category.name}
                      </h3>
                      <p className="font-body text-xs text-on-surface-variant line-clamp-2">
                        {category.description ||
                          `Explore verified ${category.name} tutors and book 1-on-1 sessions.`}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </section>

        {/* Featured Tutors Showcase */}
        <section className="bg-surface-container-low/60 border-y border-outline-variant">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div className="flex flex-col gap-1.5">
                <h2 className="font-headline text-2xl sm:text-4xl font-bold text-on-surface">
                  Featured Tutors
                </h2>
                <p className="font-body text-sm text-on-surface-variant">
                  Top-rated educators with verified credentials and open weekly slots.
                </p>
              </div>
              <Link
                href="/tutors"
                className="inline-flex items-center gap-1.5 font-semibold text-sm text-primary hover:underline"
              >
                Browse all tutors
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>

            {featuredTutorsQuery.isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {Array.from({ length: 3 }).map((_, i) => (
                  <TutorCardSkeleton key={i} />
                ))}
              </div>
            ) : featuredTutors.length === 0 ? (
              <EmptyState
                icon={GraduationCap}
                title="No featured tutors yet"
                description="Explore our full directory of vetted tutors by subject, price, and availability."
                actionLabel="Browse All Tutors"
                actionHref="/tutors"
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
                {featuredTutors.map((tutor) => (
                  <TutorCard key={tutor.id} tutor={tutor} />
                ))}
              </div>
            )}
          </div>
        </section>

        {/* How It Works */}
        <section
          id="how-it-works"
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16"
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div className="flex flex-col gap-1.5">
              <h2 className="font-headline text-2xl sm:text-4xl font-bold text-on-surface">
                How SkillBridge Works
              </h2>
              <p className="font-body text-sm text-on-surface-variant">
                Built for focused 1-on-1 learning and effortless teaching schedules.
              </p>
            </div>

            <div
              className="inline-flex p-1 rounded-lg bg-surface-container-low border border-outline-variant self-start"
              role="tablist"
              aria-label="Journey switcher"
            >
              <button
                type="button"
                role="tab"
                aria-selected={journeyTab === "student"}
                onClick={() => setJourneyTab("student")}
                className={cn(
                  "px-4 py-1.5 rounded-md font-semibold text-sm transition-colors",
                  journeyTab === "student"
                    ? "bg-surface-container-lowest text-on-surface shadow-xs"
                    : "text-on-surface-variant hover:text-on-surface"
                )}
              >
                For Students
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={journeyTab === "tutor"}
                onClick={() => setJourneyTab("tutor")}
                className={cn(
                  "px-4 py-1.5 rounded-md font-semibold text-sm transition-colors",
                  journeyTab === "tutor"
                    ? "bg-surface-container-lowest text-on-surface shadow-xs"
                    : "text-on-surface-variant hover:text-on-surface"
                )}
              >
                For Tutors
              </button>
            </div>
          </div>

          {journeyTab === "student" ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-6 flex flex-col gap-3">
                <span className="size-10 rounded-lg bg-primary-container text-primary flex items-center justify-center">
                  <UserSearch className="size-5" aria-hidden="true" />
                </span>
                <h3 className="font-semibold text-base text-on-surface">
                  Find your subject match
                </h3>
                <p className="font-body text-sm text-on-surface-variant">
                  Filter by subject, hourly rate, and verified student ratings to compare
                  tutors side by side.
                </p>
              </div>
              <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-6 flex flex-col gap-3">
                <span className="size-10 rounded-lg bg-primary-container text-primary flex items-center justify-center">
                  <CalendarClock className="size-5" aria-hidden="true" />
                </span>
                <h3 className="font-semibold text-base text-on-surface">
                  Book an open time slot
                </h3>
                <p className="font-body text-sm text-on-surface-variant">
                  Pick a date and time from the tutor&apos;s live weekly schedule with
                  instant conflict checks.
                </p>
              </div>
              <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-6 flex flex-col gap-3">
                <span className="size-10 rounded-lg bg-primary-container text-primary flex items-center justify-center">
                  <MessageSquareQuote className="size-5" aria-hidden="true" />
                </span>
                <h3 className="font-semibold text-base text-on-surface">
                  Learn and leave a review
                </h3>
                <p className="font-body text-sm text-on-surface-variant">
                  Track upcoming and completed sessions in your dashboard and rate each
                  completed lesson.
                </p>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-6 flex flex-col gap-3">
                <span className="size-10 rounded-lg bg-primary-container text-primary flex items-center justify-center">
                  <BadgeCheck className="size-5" aria-hidden="true" />
                </span>
                <h3 className="font-semibold text-base text-on-surface">
                  Create your tutor profile
                </h3>
                <p className="font-body text-sm text-on-surface-variant">
                  Set your category, subjects, teaching bio, and hourly rate with zero
                  listing fees.
                </p>
              </div>
              <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-6 flex flex-col gap-3">
                <span className="size-10 rounded-lg bg-primary-container text-primary flex items-center justify-center">
                  <CalendarClock className="size-5" aria-hidden="true" />
                </span>
                <h3 className="font-semibold text-base text-on-surface">
                  Publish weekly availability
                </h3>
                <p className="font-body text-sm text-on-surface-variant">
                  Add recurring day and hour windows so students can book confirmed
                  sessions directly.
                </p>
              </div>
              <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-6 flex flex-col gap-3">
                <span className="size-10 rounded-lg bg-primary-container text-primary flex items-center justify-center">
                  <CreditCard className="size-5" aria-hidden="true" />
                </span>
                <h3 className="font-semibold text-base text-on-surface">
                  Teach and track earnings
                </h3>
                <p className="font-body text-sm text-on-surface-variant">
                  Mark sessions completed after each lesson and monitor ratings and total
                  earnings.
                </p>
              </div>
            </div>
          )}
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
