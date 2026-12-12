"use client";

import * as React from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertCircle,
  ArrowLeft,
  CalendarClock,
  CheckCircle2,
  Loader2,
  MessageSquare,
  Star,
} from "lucide-react";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { PaginationControls } from "@/components/shared/pagination-controls";
import { PublicFooter } from "@/components/shared/public-footer";
import { PublicHeader } from "@/components/shared/public-header";
import { StarRatingDisplay } from "@/components/shared/star-rating";
import { FeaturedBadge, VerifiedBadge } from "@/components/shared/status-badge";
import { useAuth } from "@/hooks/use-auth";
import { bookingApi, getErrorMessage, publicApi } from "@/lib/api";
import {
  formatCurrency,
  formatCurrencyExact,
  formatDayLabel,
  formatSessionDate,
  getAvatarUrl,
  getInitials,
  getTutorAvailability,
  getTutorRating,
  getTutorReviewCount,
  isTutorFeatured,
} from "@/lib/format";
import { bookingSchema, timeToMinutes } from "@/lib/schemas";

function getTomorrowIsoDate(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().slice(0, 10);
}

function TutorProfileContent() {
  const params = useParams<{ id: string }>();
  const tutorId = params.id;
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user, isAuthenticated, isBanned } = useAuth();

  const [reviewsPage, setReviewsPage] = React.useState(1);

  const tutorQuery = useQuery({
    queryKey: ["tutor", tutorId],
    queryFn: async () => (await publicApi.getTutorById(tutorId)).data,
    enabled: Boolean(tutorId),
  });

  const tutor = tutorQuery.data;

  const reviewsQuery = useQuery({
    queryKey: ["tutor", tutor?.id || tutorId, "reviews", reviewsPage],
    queryFn: async () =>
      publicApi.getTutorReviews(tutor?.id || tutorId, {
        page: reviewsPage,
        limit: 5,
      }),
    enabled: Boolean(tutor && (!tutor.reviews || tutor.reviews.length === 0)),
    retry: false,
  });

  const reviews =
    tutor?.reviews && tutor.reviews.length > 0
      ? tutor.reviews
      : (reviewsQuery.data?.data ?? []);
  const reviewsMeta = reviewsQuery.data?.meta;

  // Booking form state
  const [selectedSubject, setSelectedSubject] = React.useState<string | null>(null);
  const [sessionDate, setSessionDate] = React.useState(getTomorrowIsoDate);
  const [startTime, setStartTime] = React.useState("10:00");
  const [endTime, setEndTime] = React.useState("11:00");
  const [notes, setNotes] = React.useState("");
  const [bookingError, setBookingError] = React.useState<string | null>(null);
  const [bookingSuccess, setBookingSuccess] = React.useState<string | null>(null);

  const subject = selectedSubject ?? tutor?.subjects?.[0] ?? "";

  const durationMinutes = React.useMemo(() => {
    const start = timeToMinutes(startTime);
    const end = timeToMinutes(endTime);
    if (start < 0 || end < 0) return 0;
    return end - start;
  }, [startTime, endTime]);

  const durationHours = durationMinutes > 0 ? durationMinutes / 60 : 0;
  const estimatedTotal = tutor ? tutor.hourlyRate * durationHours : 0;

  const createBookingMutation = useMutation({
    mutationFn: bookingApi.createBooking,
    onSuccess: async () => {
      setBookingError(null);
      setBookingSuccess("Session confirmed! Added to your Student Dashboard.");
      toast.success("Session confirmed! View it in My Bookings.");
      setNotes("");
      await queryClient.invalidateQueries({ queryKey: ["bookings"] });
    },
    onError: (err) => {
      const msg = getErrorMessage(err, "Unable to confirm booking.");
      setBookingSuccess(null);
      setBookingError(msg);
      toast.error(msg);
    },
  });

  function handleBookingSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBookingError(null);
    setBookingSuccess(null);

    if (!tutor) return;

    if (!isAuthenticated || !user) {
      router.push(`/login?redirect=${encodeURIComponent(`/tutors/${tutorId}`)}`);
      return;
    }

    if (isBanned) {
      setBookingError("Your account is suspended and cannot create bookings.");
      return;
    }

    if (user.role !== "STUDENT") {
      setBookingError("Only Student accounts can book tutoring sessions.");
      return;
    }

    if (user.id === tutor.userId) {
      setBookingError("You cannot book a session with your own tutor profile.");
      return;
    }

    const parsed = bookingSchema.safeParse({
      subject: subject || tutor.subjects?.[0] || tutor.category?.name || "Tutoring",
      sessionDate,
      startTime,
      endTime,
      notes: notes.trim() || undefined,
    });

    if (!parsed.success) {
      const msg = parsed.error.issues[0]?.message || "Please check your booking details.";
      setBookingError(msg);
      return;
    }

    createBookingMutation.mutate({
      tutorId: tutor.id,
      subject: parsed.data.subject,
      sessionDate: parsed.data.sessionDate,
      startTime: parsed.data.startTime,
      endTime: parsed.data.endTime,
      notes: parsed.data.notes,
    });
  }

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      <PublicHeader />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10">
        <nav aria-label="Breadcrumb" className="mb-6">
          <Link
            href="/tutors"
            className="inline-flex items-center gap-1.5 font-semibold text-xs text-on-surface-variant hover:text-primary transition-colors"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to Browse Tutors
          </Link>
        </nav>

        {tutorQuery.isLoading ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-pulse">
            <div className="lg:col-span-8 flex flex-col gap-6">
              <div className="h-48 rounded-md bg-surface-container-lowest border border-outline-variant" />
              <div className="h-36 rounded-md bg-surface-container-lowest border border-outline-variant" />
              <div className="h-44 rounded-md bg-surface-container-lowest border border-outline-variant" />
            </div>
            <div className="lg:col-span-4 h-96 rounded-md bg-surface-container-lowest border border-outline-variant" />
          </div>
        ) : tutorQuery.isError || !tutor ? (
          <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-10 text-center flex flex-col items-center gap-3">
            <span className="size-12 rounded-full bg-error-container text-on-error-container flex items-center justify-center">
              <AlertCircle className="size-6" aria-hidden="true" />
            </span>
            <h1 className="font-headline text-xl font-bold text-on-surface">
              Tutor profile not found
            </h1>
            <p className="font-body text-sm text-on-surface-variant max-w-md">
              {tutorQuery.isError
                ? getErrorMessage(tutorQuery.error)
                : "This tutor profile may have been removed."}
            </p>
            <Link
              href="/tutors"
              className="mt-2 px-5 py-2.5 rounded-lg bg-primary text-on-primary font-semibold text-sm"
            >
              Browse Available Tutors
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Content Column */}
            <div className="lg:col-span-8 flex flex-col gap-6">
              {/* Tutor Header Card */}
              <section className="bg-surface-container-lowest border border-outline-variant rounded-md p-6 shadow-xs flex flex-col sm:flex-row items-start gap-5">
                <Avatar className="size-24 border border-outline-variant shrink-0">
                  {getAvatarUrl(tutor.user) && (
                    <AvatarImage
                      src={getAvatarUrl(tutor.user)}
                      alt={tutor.user?.name || "Tutor"}
                    />
                  )}
                  <AvatarFallback className="bg-primary-container text-on-primary-container font-bold text-xl">
                    {getInitials(tutor.user?.name)}
                  </AvatarFallback>
                </Avatar>

                <div className="flex-1 flex flex-col gap-3 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="font-headline text-2xl font-bold text-on-surface">
                      {tutor.user?.name || "SkillBridge Tutor"}
                    </h1>
                    {isTutorFeatured(tutor) && <FeaturedBadge />}
                    <VerifiedBadge />
                    {tutor.category?.name && (
                      <span className="px-2.5 py-0.5 rounded-full bg-primary-container text-on-primary-container font-semibold text-xs">
                        {tutor.category.name}
                      </span>
                    )}
                  </div>

                  <p className="font-body text-base text-on-surface-variant">
                    {tutor.headline}
                  </p>

                  <div className="flex flex-wrap items-center gap-4 text-on-surface tabular-nums text-sm">
                    <span className="inline-flex items-center gap-1">
                      <Star className="size-4.5 fill-star text-star" aria-hidden="true" />
                      <strong>
                        {getTutorRating(tutor) > 0
                          ? getTutorRating(tutor).toFixed(1)
                          : "New"}
                      </strong>
                      <span className="text-on-surface-variant">
                        ({getTutorReviewCount(tutor)} reviews)
                      </span>
                    </span>
                    <span className="text-outline-variant">|</span>
                    <span className="text-on-surface-variant">
                      {tutor.experienceYears}{" "}
                      {tutor.experienceYears === 1 ? "year" : "years"} experience
                    </span>
                    <span className="text-outline-variant">|</span>
                    <span className="font-mono font-medium text-on-surface">
                      {formatCurrencyExact(tutor.hourlyRate)} / hr
                    </span>
                  </div>

                  {tutor.subjects && tutor.subjects.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-1">
                      {tutor.subjects.map((subj) => (
                        <span
                          key={subj}
                          className="px-3 py-1 rounded-full bg-primary-container text-on-primary-container font-semibold text-xs"
                        >
                          {subj}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </section>

              {/* Bio Section */}
              <section className="bg-surface-container-lowest border border-outline-variant rounded-md p-6 shadow-xs flex flex-col gap-3">
                <h2 className="font-headline text-xl font-semibold text-on-surface">
                  About {tutor.user?.name?.split(" ")[0] || "this Tutor"}
                </h2>
                <p className="font-body text-sm text-on-surface-variant max-w-prose text-pretty whitespace-pre-line leading-relaxed">
                  {tutor.bio}
                </p>
              </section>

              {/* Weekly Availability Schedule */}
              <section className="bg-surface-container-lowest border border-outline-variant rounded-md p-6 shadow-xs flex flex-col gap-4">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-headline text-xl font-semibold text-on-surface">
                    Weekly Availability
                  </h2>
                  <span className="font-body text-xs text-on-surface-variant">
                    Recurring weekly windows
                  </span>
                </div>

                {getTutorAvailability(tutor).length === 0 ? (
                  <div className="p-4 rounded-lg border border-outline-variant bg-surface-container-low/50 flex items-center gap-3 text-on-surface-variant">
                    <CalendarClock className="size-5 shrink-0" aria-hidden="true" />
                    <span className="font-body text-sm">
                      This tutor has not published weekly availability slots yet.
                    </span>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {getTutorAvailability(tutor).map((slot, index) => (
                      <div
                        key={slot.id || `${slot.day}-${slot.startTime}-${index}`}
                        className="p-3.5 rounded-lg border border-outline-variant bg-surface-container-low/50 flex items-center justify-between"
                      >
                        <span className="font-semibold text-sm text-on-surface">
                          {formatDayLabel(slot.day)}
                        </span>
                        <span className="font-mono text-sm font-medium text-primary tabular-nums">
                          {slot.startTime}–{slot.endTime}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              {/* Student Reviews */}
              <section className="bg-surface-container-lowest border border-outline-variant rounded-md p-6 shadow-xs flex flex-col gap-5">
                <div className="flex items-center justify-between">
                  <h2 className="font-headline text-xl font-semibold text-on-surface">
                    Student Reviews ({reviewsMeta?.total ?? getTutorReviewCount(tutor)})
                  </h2>
                  <span className="inline-flex items-center gap-1 font-semibold text-sm text-on-surface tabular-nums">
                    <Star className="size-4.5 fill-star text-star" aria-hidden="true" />
                    {getTutorRating(tutor) > 0
                      ? `${getTutorRating(tutor).toFixed(1)} average`
                      : "No ratings yet"}
                  </span>
                </div>

                {reviewsQuery.isLoading ? (
                  <div className="space-y-3 animate-pulse">
                    <div className="h-16 rounded bg-surface-container-low" />
                    <div className="h-16 rounded bg-surface-container-low" />
                  </div>
                ) : reviews.length === 0 ? (
                  <div className="p-5 rounded-lg border border-outline-variant bg-surface-container-low/40 flex items-center gap-3 text-on-surface-variant">
                    <MessageSquare className="size-5 shrink-0" aria-hidden="true" />
                    <span className="font-body text-sm">
                      No student reviews yet. Be the first to book and review a session!
                    </span>
                  </div>
                ) : (
                  <div className="divide-y divide-outline-variant flex flex-col gap-4">
                    {reviews.map((review) => (
                      <article
                        key={review.id}
                        className="pt-4 first:pt-0 flex flex-col gap-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-sm text-on-surface">
                            {review.student?.name || "Verified Student"}
                          </span>
                          <span className="font-body text-xs text-on-surface-variant tabular-nums">
                            {formatSessionDate(review.createdAt)}
                          </span>
                        </div>
                        <StarRatingDisplay rating={review.rating} />
                        {review.comment && (
                          <p className="font-body text-sm text-on-surface-variant">
                            {review.comment}
                          </p>
                        )}
                      </article>
                    ))}
                  </div>
                )}

                {reviewsMeta && (
                  <PaginationControls
                    page={reviewsPage}
                    totalPages={reviewsMeta.totalPages}
                    onPageChange={setReviewsPage}
                  />
                )}
              </section>
            </div>

            {/* Right Sticky Instant Booking Panel */}
            <aside className="lg:col-span-4 lg:sticky lg:top-24 bg-surface-container-lowest border border-outline-variant rounded-md p-6 shadow-md flex flex-col gap-5">
              <header className="flex items-baseline justify-between border-b border-outline-variant pb-4">
                <div>
                  <h2 className="font-headline text-xl font-semibold text-on-surface">
                    Book a Session
                  </h2>
                  <p className="font-body text-xs text-on-surface-variant">
                    Instant confirmation
                  </p>
                </div>
                <span className="font-mono text-lg font-semibold text-on-surface tabular-nums">
                  {formatCurrency(tutor.hourlyRate)}
                  <span className="font-body text-xs text-on-surface-variant font-normal">
                    /hr
                  </span>
                </span>
              </header>

              <form onSubmit={handleBookingSubmit} className="flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                  <Label
                    htmlFor="book-subject"
                    className="text-xs font-semibold text-on-surface"
                  >
                    Subject
                  </Label>
                  {tutor.subjects && tutor.subjects.length > 0 ? (
                    <select
                      id="book-subject"
                      value={subject}
                      onChange={(e) => setSelectedSubject(e.target.value)}
                      className="w-full h-10 px-3 rounded-lg bg-surface-container-lowest border border-outline-variant text-on-surface font-body text-sm focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none"
                    >
                      {tutor.subjects.map((subj) => (
                        <option key={subj} value={subj}>
                          {subj}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <Input
                      id="book-subject"
                      type="text"
                      placeholder="Enter subject topic..."
                      value={subject}
                      onChange={(e) => setSelectedSubject(e.target.value)}
                      className="h-10 bg-surface-container-lowest"
                    />
                  )}
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label
                    htmlFor="book-date"
                    className="text-xs font-semibold text-on-surface"
                  >
                    Session Date
                  </Label>
                  <Input
                    id="book-date"
                    type="date"
                    value={sessionDate}
                    min={new Date().toISOString().slice(0, 10)}
                    onChange={(e) => setSessionDate(e.target.value)}
                    className="h-10 font-mono text-sm bg-surface-container-lowest"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="flex flex-col gap-1.5">
                    <Label
                      htmlFor="book-start"
                      className="text-xs font-semibold text-on-surface"
                    >
                      Start Time
                    </Label>
                    <Input
                      id="book-start"
                      type="time"
                      value={startTime}
                      onChange={(e) => setStartTime(e.target.value)}
                      className="h-10 font-mono text-sm bg-surface-container-lowest"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <Label
                      htmlFor="book-end"
                      className="text-xs font-semibold text-on-surface"
                    >
                      End Time
                    </Label>
                    <Input
                      id="book-end"
                      type="time"
                      value={endTime}
                      onChange={(e) => setEndTime(e.target.value)}
                      className="h-10 font-mono text-sm bg-surface-container-lowest"
                    />
                  </div>
                </div>

                {durationMinutes <= 0 && (
                  <div
                    role="alert"
                    className="p-3 rounded-lg bg-error-container text-on-error-container flex items-start gap-2"
                  >
                    <AlertCircle className="size-4 shrink-0 mt-0.5" aria-hidden="true" />
                    <span className="font-body text-xs">
                      End time must be after start time.
                    </span>
                  </div>
                )}

                {bookingError && durationMinutes > 0 && (
                  <div
                    role="alert"
                    className="p-3 rounded-lg bg-error-container text-on-error-container flex items-start gap-2"
                  >
                    <AlertCircle className="size-4 shrink-0 mt-0.5" aria-hidden="true" />
                    <span className="font-body text-xs">{bookingError}</span>
                  </div>
                )}

                {bookingSuccess && (
                  <div
                    role="status"
                    className="p-3 rounded-lg bg-success-container text-on-success-container flex flex-col gap-1.5"
                  >
                    <div className="flex items-start gap-2">
                      <CheckCircle2
                        className="size-4 shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span className="font-body text-xs">{bookingSuccess}</span>
                    </div>
                    <Link
                      href="/dashboard/bookings"
                      className="text-xs font-semibold underline pl-6"
                    >
                      Go to My Bookings
                    </Link>
                  </div>
                )}

                <div className="flex flex-col gap-1.5">
                  <Label
                    htmlFor="book-notes"
                    className="text-xs font-semibold text-on-surface"
                  >
                    Session Notes{" "}
                    <span className="text-outline font-normal">(optional)</span>
                  </Label>
                  <Textarea
                    id="book-notes"
                    rows={2}
                    placeholder="Topics or homework problems to cover..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="bg-surface-container-lowest"
                  />
                </div>

                {/* Live Price Calculation */}
                <div className="p-3.5 rounded-lg bg-surface-container-low border border-outline-variant flex items-center justify-between tabular-nums">
                  <div className="flex flex-col">
                    <span className="font-semibold text-xs text-on-surface">
                      Estimated Total
                    </span>
                    <span className="font-body text-xs text-on-surface-variant">
                      {formatCurrency(tutor.hourlyRate)}/hr ×{" "}
                      {durationHours > 0
                        ? durationHours.toFixed(2).replace(/\.00$/, "")
                        : "0"}{" "}
                      hrs
                    </span>
                  </div>
                  <span className="font-headline text-xl font-bold text-primary tabular-nums">
                    {formatCurrencyExact(estimatedTotal)}
                  </span>
                </div>

                {!isAuthenticated ? (
                  <Link
                    href={`/login?redirect=${encodeURIComponent(`/tutors/${tutorId}`)}`}
                    className="w-full inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-primary text-on-primary font-semibold text-sm hover:bg-primary/90 shadow-xs"
                  >
                    Sign In to Book Session
                  </Link>
                ) : user?.role !== "STUDENT" ? (
                  <div className="p-3 rounded-lg bg-warning-container text-on-warning-container font-body text-xs">
                    Signed in as <strong>{user?.role}</strong>. Switch to a Student
                    account to book sessions.
                  </div>
                ) : (
                  <Button
                    type="submit"
                    disabled={
                      createBookingMutation.isPending || durationMinutes <= 0
                    }
                    className="w-full h-11 font-semibold text-sm shadow-xs"
                  >
                    {createBookingMutation.isPending && (
                      <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                    )}
                    Confirm Booking
                  </Button>
                )}
              </form>
            </aside>
          </div>
        )}
      </main>

      <PublicFooter />
    </div>
  );
}

export default function TutorProfilePage() {
  return (
    <React.Suspense
      fallback={
        <div className="min-h-screen flex flex-col bg-surface">
          <div className="h-16 bg-surface-container-lowest border-b border-outline-variant" />
          <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 animate-pulse">
            <div className="lg:col-span-8 h-96 rounded-md bg-surface-container-lowest border border-outline-variant" />
            <div className="lg:col-span-4 h-96 rounded-md bg-surface-container-lowest border border-outline-variant" />
          </div>
        </div>
      }
    >
      <TutorProfileContent />
    </React.Suspense>
  );
}
