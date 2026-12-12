"use client";

import * as React from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Info, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { AUTH_QUERY_KEY, useAuth } from "@/hooks/use-auth";
import { getErrorMessage, publicApi, tutorApi } from "@/lib/api";
import { tutorProfileSchema } from "@/lib/schemas";

export default function TutorProfilePage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const tutorProfileQuery = useQuery({
    queryKey: ["tutor", user?.id, "self-profile"],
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

  const existing = tutorProfileQuery.data ?? user?.tutorProfile;

  const categoriesQuery = useQuery({
    queryKey: ["categories"],
    queryFn: async () => (await publicApi.getCategories()).data ?? [],
  });

  const categories = categoriesQuery.data ?? [];

  const [draft, setDraft] = React.useState<{
    categoryId?: string;
    hourlyRate?: string;
    experienceYears?: string;
    headline?: string;
    bio?: string;
    subjects?: string;
  }>({});
  const [fieldErrors, setFieldErrors] = React.useState<Record<string, string>>({});

  const categoryId = draft.categoryId ?? existing?.categoryId ?? categories[0]?.id ?? "";
  const hourlyRate =
    draft.hourlyRate ?? (existing ? String(existing.hourlyRate ?? 50) : "50");
  const experienceYears =
    draft.experienceYears ?? (existing ? String(existing.experienceYears ?? 0) : "2");
  const headline = draft.headline ?? existing?.headline ?? "";
  const bio = draft.bio ?? existing?.bio ?? "";
  const subjects = draft.subjects ?? existing?.subjects?.join(", ") ?? "";

  const upsertMutation = useMutation({
    mutationFn: tutorApi.upsertProfile,
    onSuccess: async () => {
      setDraft({});
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: AUTH_QUERY_KEY }),
        queryClient.invalidateQueries({ queryKey: ["tutor"] }),
        queryClient.invalidateQueries({ queryKey: ["tutors"] }),
      ]);
      toast.success("Tutor profile saved successfully!");
    },
    onError: (err) => {
      toast.error(getErrorMessage(err, "Unable to save tutor profile."));
    },
  });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFieldErrors({});

    const parsed = tutorProfileSchema.safeParse({
      categoryId,
      headline,
      bio,
      hourlyRate: Number(hourlyRate),
      experienceYears: Number(experienceYears),
      subjects,
    });

    if (!parsed.success) {
      const errs: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0]);
        if (!errs[key]) errs[key] = issue.message;
      }
      setFieldErrors(errs);
      return;
    }

    const subjectList = parsed.data.subjects
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    if (subjectList.length === 0) {
      setFieldErrors({ subjects: "Enter at least one subject." });
      return;
    }

    upsertMutation.mutate({
      categoryId: parsed.data.categoryId,
      headline: parsed.data.headline,
      bio: parsed.data.bio,
      hourlyRate: parsed.data.hourlyRate,
      experienceYears: parsed.data.experienceYears,
      subjects: subjectList,
    });
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-headline text-2xl sm:text-4xl font-bold text-on-surface">
          Tutor Profile
        </h1>
        <p className="font-body text-sm text-on-surface-variant">
          Update your public marketplace listing details.
        </p>
      </div>

      {!existing && (
        <div className="bg-primary-container/60 border border-primary/20 rounded-md p-4 flex items-start gap-3 max-w-3xl">
          <Info className="size-5 text-primary shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <p className="font-semibold text-sm text-on-surface">
              Welcome! Create your public tutor profile
            </p>
            <p className="font-body text-xs text-on-surface-variant">
              Students will see these details when browsing SkillBridge. After saving,
              configure your weekly slots on the Availability page.
            </p>
          </div>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="bg-surface-container-lowest border border-outline-variant rounded-md p-6 shadow-xs max-w-3xl flex flex-col gap-5"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="tutor-category" className="text-xs font-semibold text-on-surface">
              Category
            </Label>
            <select
              id="tutor-category"
              value={categoryId}
              onChange={(e) => setDraft((prev) => ({ ...prev, categoryId: e.target.value }))}
              className="h-10 px-3 rounded-lg bg-surface-container-lowest border border-outline-variant text-on-surface font-body text-sm focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none"
            >
              <option value="" disabled>
                Select a category
              </option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
            {fieldErrors.categoryId && (
              <p className="text-xs text-error font-medium">{fieldErrors.categoryId}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="tutor-rate" className="text-xs font-semibold text-on-surface">
                Hourly Rate ($)
              </Label>
              <Input
                id="tutor-rate"
                type="number"
                min={0}
                step="0.01"
                value={hourlyRate}
                onChange={(e) => setDraft((prev) => ({ ...prev, hourlyRate: e.target.value }))}
                aria-invalid={Boolean(fieldErrors.hourlyRate)}
                className="h-10 font-mono text-sm bg-surface-container-lowest"
              />
              {fieldErrors.hourlyRate && (
                <p className="text-xs text-error font-medium">{fieldErrors.hourlyRate}</p>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="tutor-exp" className="text-xs font-semibold text-on-surface">
                Experience (yrs)
              </Label>
              <Input
                id="tutor-exp"
                type="number"
                min={0}
                value={experienceYears}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, experienceYears: e.target.value }))
                }
                aria-invalid={Boolean(fieldErrors.experienceYears)}
                className="h-10 font-mono text-sm bg-surface-container-lowest"
              />
              {fieldErrors.experienceYears && (
                <p className="text-xs text-error font-medium">
                  {fieldErrors.experienceYears}
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="tutor-headline" className="text-xs font-semibold text-on-surface">
            Headline
          </Label>
          <Input
            id="tutor-headline"
            type="text"
            placeholder="e.g. PhD in Applied Mathematics · University Lecturer & AP Calculus Specialist"
            value={headline}
            onChange={(e) => setDraft((prev) => ({ ...prev, headline: e.target.value }))}
            aria-invalid={Boolean(fieldErrors.headline)}
            className="h-10 bg-surface-container-lowest"
          />
          {fieldErrors.headline && (
            <p className="text-xs text-error font-medium">{fieldErrors.headline}</p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="tutor-bio" className="text-xs font-semibold text-on-surface">
            Bio
          </Label>
          <Textarea
            id="tutor-bio"
            rows={4}
            placeholder="Describe your teaching approach, credentials, and student outcomes..."
            value={bio}
            onChange={(e) => setDraft((prev) => ({ ...prev, bio: e.target.value }))}
            aria-invalid={Boolean(fieldErrors.bio)}
            className="bg-surface-container-lowest"
          />
          {fieldErrors.bio && (
            <p className="text-xs text-error font-medium">{fieldErrors.bio}</p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="tutor-subjects" className="text-xs font-semibold text-on-surface">
            Subjects (comma-separated)
          </Label>
          <Input
            id="tutor-subjects"
            type="text"
            placeholder="Calculus I & II, Linear Algebra, Statistics"
            value={subjects}
            onChange={(e) => setDraft((prev) => ({ ...prev, subjects: e.target.value }))}
            aria-invalid={Boolean(fieldErrors.subjects)}
            className="h-10 bg-surface-container-lowest"
          />
          {fieldErrors.subjects && (
            <p className="text-xs text-error font-medium">{fieldErrors.subjects}</p>
          )}
        </div>

        <div className="pt-2">
          <Button
            type="submit"
            disabled={upsertMutation.isPending}
            className="h-10 px-5 font-semibold text-sm shadow-xs"
          >
            {upsertMutation.isPending && (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            )}
            Save Tutor Profile
          </Button>
        </div>
      </form>
    </div>
  );
}
