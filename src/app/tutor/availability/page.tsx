"use client";

import * as React from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertCircle, CalendarClock, Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { EmptyState } from "@/components/shared/empty-state";
import { AUTH_QUERY_KEY, useAuth } from "@/hooks/use-auth";
import { getErrorMessage, publicApi, tutorApi } from "@/lib/api";
import {
  DAYS_OF_WEEK,
  formatDayLabel,
  getTutorAvailability,
} from "@/lib/format";
import { availabilitySlotSchema, timeToMinutes } from "@/lib/schemas";
import type { AvailabilitySlot } from "@/types";

export default function TutorAvailabilityPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const tutorUserId = user?.id;

  const tutorDetailQuery = useQuery({
    queryKey: ["tutor", tutorUserId, "self-availability"],
    queryFn: async () => {
      try {
        return (await publicApi.getTutorById(tutorUserId as string)).data;
      } catch {
        return null;
      }
    },
    enabled: Boolean(tutorUserId),
    retry: false,
  });

  const [draftSlots, setDraftSlots] = React.useState<AvailabilitySlot[] | null>(null);
  const [day, setDay] = React.useState<string>("MONDAY");
  const [startTime, setStartTime] = React.useState("09:00");
  const [endTime, setEndTime] = React.useState("14:00");
  const [editingIndex, setEditingIndex] = React.useState<number | null>(null);
  const [slotError, setSlotError] = React.useState<string | null>(null);

  const tutorProfile = tutorDetailQuery.data ?? user?.tutorProfile;
  const serverSlots: AvailabilitySlot[] = (
    tutorDetailQuery.data
      ? getTutorAvailability(tutorDetailQuery.data)
      : tutorProfile
        ? getTutorAvailability(tutorProfile)
        : []
  ).map((s) => ({
    day: s.day.toUpperCase(),
    startTime: s.startTime,
    endTime: s.endTime,
  }));

  const slots = draftSlots ?? serverSlots;
  const hasUnsavedChanges = draftSlots !== null;

  const saveMutation = useMutation({
    mutationFn: (nextSlots: AvailabilitySlot[]) =>
      tutorApi.updateAvailability(nextSlots),
    onSuccess: async () => {
      setDraftSlots(null);
      toast.success("Weekly availability saved!");
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: AUTH_QUERY_KEY }),
        queryClient.invalidateQueries({ queryKey: ["tutor"] }),
      ]);
    },
    onError: (err) => {
      toast.error(getErrorMessage(err, "Unable to save availability slots."));
    },
  });

  function handleAddOrUpdateSlot(e: React.FormEvent) {
    e.preventDefault();
    setSlotError(null);

    const parsed = availabilitySlotSchema.safeParse({ day, startTime, endTime });
    if (!parsed.success) {
      setSlotError(parsed.error.issues[0]?.message || "Invalid time slot.");
      return;
    }

    const newStart = timeToMinutes(parsed.data.startTime);
    const newEnd = timeToMinutes(parsed.data.endTime);

    const overlaps = slots.some((existing, idx) => {
      if (editingIndex === idx) return false;
      if (existing.day.toUpperCase() !== parsed.data.day.toUpperCase()) return false;
      const exStart = timeToMinutes(existing.startTime);
      const exEnd = timeToMinutes(existing.endTime);
      return newStart < exEnd && newEnd > exStart;
    });

    if (overlaps) {
      setSlotError(
        `This window overlaps an existing slot on ${formatDayLabel(parsed.data.day)}.`
      );
      return;
    }

    const nextSlots = [...slots];
    const normalized: AvailabilitySlot = {
      day: parsed.data.day.toUpperCase(),
      startTime: parsed.data.startTime,
      endTime: parsed.data.endTime,
    };

    if (editingIndex !== null) {
      nextSlots[editingIndex] = normalized;
      setEditingIndex(null);
    } else {
      nextSlots.push(normalized);
    }

    // Sort by weekday order then startTime
    nextSlots.sort((a, b) => {
      const dayDiff =
        DAYS_OF_WEEK.indexOf(a.day.toUpperCase() as (typeof DAYS_OF_WEEK)[number]) -
        DAYS_OF_WEEK.indexOf(b.day.toUpperCase() as (typeof DAYS_OF_WEEK)[number]);
      if (dayDiff !== 0) return dayDiff;
      return timeToMinutes(a.startTime) - timeToMinutes(b.startTime);
    });

    setDraftSlots(nextSlots);
  }

  function handleRemoveSlot(index: number) {
    setDraftSlots(slots.filter((_, idx) => idx !== index));
    if (editingIndex === index) setEditingIndex(null);
  }

  function handleEditSlot(index: number) {
    const slot = slots[index];
    setDay(slot.day.toUpperCase());
    setStartTime(slot.startTime);
    setEndTime(slot.endTime);
    setEditingIndex(index);
    setSlotError(null);
  }

  if (!tutorDetailQuery.isLoading && !tutorProfile) {
    return (
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="font-headline text-2xl sm:text-4xl font-bold text-on-surface">
            Weekly Availability
          </h1>
          <p className="font-body text-sm text-on-surface-variant">
            Define open teaching windows for students to book.
          </p>
        </div>

        <EmptyState
          icon={CalendarClock}
          title="Create your tutor profile first"
          description="You need an active tutor profile before publishing weekly availability slots."
          actionLabel="Set Up Tutor Profile"
          actionHref="/tutor/profile"
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-2xl sm:text-4xl font-bold text-on-surface">
            Weekly Availability
          </h1>
          <p className="font-body text-sm text-on-surface-variant">
            Define open teaching windows for students to book.
          </p>
        </div>

        <Button
          type="button"
          disabled={saveMutation.isPending}
          onClick={() => saveMutation.mutate(slots)}
          className="h-10 px-5 font-semibold text-sm self-start shadow-xs"
        >
          {saveMutation.isPending && (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          )}
          Save Availability
        </Button>
      </div>

      <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-6 shadow-xs flex flex-col gap-5 max-w-3xl">
        <form
          onSubmit={handleAddOrUpdateSlot}
          className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end"
        >
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="slot-day" className="text-xs font-semibold text-on-surface">
              Day
            </Label>
            <select
              id="slot-day"
              value={day}
              onChange={(e) => setDay(e.target.value)}
              className="h-10 px-3 rounded-lg bg-surface-container-lowest border border-outline-variant text-on-surface font-body text-sm focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none"
            >
              {DAYS_OF_WEEK.map((d) => (
                <option key={d} value={d}>
                  {formatDayLabel(d)}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="slot-start" className="text-xs font-semibold text-on-surface">
              Start Time
            </Label>
            <Input
              id="slot-start"
              type="time"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="h-10 font-mono text-sm bg-surface-container-lowest"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="slot-end" className="text-xs font-semibold text-on-surface">
              End Time
            </Label>
            <Input
              id="slot-end"
              type="time"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              className="h-10 font-mono text-sm bg-surface-container-lowest"
            />
          </div>

          <Button type="submit" className="h-10 font-semibold text-sm gap-1.5">
            <Plus className="size-4" aria-hidden="true" />
            {editingIndex !== null ? "Update Slot" : "Add Slot"}
          </Button>
        </form>

        {slotError && (
          <div
            role="alert"
            className="p-3 rounded-lg bg-error-container text-on-error-container flex items-start gap-2"
          >
            <AlertCircle className="size-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span className="font-body text-xs">{slotError}</span>
          </div>
        )}

        {hasUnsavedChanges && (
          <p className="font-body text-xs text-warning font-medium">
            You have unsaved schedule changes. Click &ldquo;Save Availability&rdquo; to
            publish them.
          </p>
        )}

        {slots.length === 0 ? (
          <div className="border-t border-outline-variant pt-5 text-center py-8 text-on-surface-variant font-body text-sm">
            No weekly slots added yet. Use the form above to add your teaching hours.
          </div>
        ) : (
          <div className="divide-y divide-outline-variant border-t border-outline-variant pt-2">
            {slots.map((slot, idx) => (
              <div
                key={`${slot.day}-${slot.startTime}-${slot.endTime}-${idx}`}
                className="py-3 flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-4">
                  <span className="font-semibold text-sm text-on-surface w-28">
                    {formatDayLabel(slot.day)}
                  </span>
                  <span className="font-mono text-sm font-medium text-primary tabular-nums">
                    {slot.startTime} – {slot.endTime}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => handleEditSlot(idx)}
                    className="inline-flex items-center gap-1 font-semibold text-xs text-primary hover:underline"
                  >
                    <Pencil className="size-3.5" aria-hidden="true" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRemoveSlot(idx)}
                    className="inline-flex items-center gap-1 font-semibold text-xs text-on-error-container hover:underline"
                  >
                    <Trash2 className="size-3.5" aria-hidden="true" />
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="pt-2 border-t border-outline-variant flex items-center justify-between gap-3">
          <Link
            href={`/tutors/${user?.id ?? ""}`}
            className="font-semibold text-xs text-primary hover:underline"
          >
            Preview public profile →
          </Link>
          <Button
            type="button"
            disabled={saveMutation.isPending}
            onClick={() => saveMutation.mutate(slots)}
            className="h-10 px-5 font-semibold text-sm shadow-xs"
          >
            {saveMutation.isPending && (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            )}
            Save Availability
          </Button>
        </div>
      </div>
    </div>
  );
}
