"use client";

import * as React from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AUTH_QUERY_KEY, useAuth } from "@/hooks/use-auth";
import { authApi, getErrorMessage } from "@/lib/api";
import { getAvatarUrl, getInitials } from "@/lib/format";
import { studentProfileSchema } from "@/lib/schemas";

export default function StudentProfilePage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const [nameInput, setNameInput] = React.useState<string | null>(null);
  const [phoneInput, setPhoneInput] = React.useState<string | null>(null);
  const [avatarInput, setAvatarInput] = React.useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = React.useState<{
    name?: string;
    phone?: string;
    avatar?: string;
  }>({});

  const name = nameInput ?? user?.name ?? "";
  const phone = phoneInput ?? user?.phone ?? "";
  const avatar = avatarInput ?? getAvatarUrl(user) ?? "";

  const updateMutation = useMutation({
    mutationFn: authApi.updateProfile,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: AUTH_QUERY_KEY });
      setNameInput(null);
      setPhoneInput(null);
      setAvatarInput(null);
      toast.success("Profile updated successfully.");
    },
    onError: (err) => {
      toast.error(getErrorMessage(err, "Unable to update profile."));
    },
  });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFieldErrors({});

    const parsed = studentProfileSchema.safeParse({ name, phone, avatar });
    if (!parsed.success) {
      const errs: typeof fieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof typeof fieldErrors;
        if (!errs[key]) errs[key] = issue.message;
      }
      setFieldErrors(errs);
      return;
    }

    updateMutation.mutate({
      name: parsed.data.name,
      phone: parsed.data.phone || null,
      avatar: parsed.data.avatar || null,
    });
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-headline text-2xl sm:text-4xl font-bold text-on-surface">
          Profile Settings
        </h1>
        <p className="font-body text-sm text-on-surface-variant">
          Keep your contact details and avatar up to date for your tutors.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-surface-container-lowest border border-outline-variant rounded-md p-6 shadow-xs max-w-2xl flex flex-col gap-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <Avatar className="size-16 border border-outline-variant shrink-0">
            {avatar && <AvatarImage src={avatar} alt={name || "Student"} />}
            <AvatarFallback className="bg-primary-container text-on-primary-container font-bold text-base">
              {getInitials(name || user?.name)}
            </AvatarFallback>
          </Avatar>
          <div className="flex flex-col gap-1.5 flex-1">
            <Label htmlFor="student-avatar" className="text-xs font-semibold text-on-surface">
              Profile Avatar URL
            </Label>
            <Input
              id="student-avatar"
              type="url"
              placeholder="https://example.com/avatar.jpg"
              value={avatar}
              onChange={(e) => setAvatarInput(e.target.value)}
              aria-invalid={Boolean(fieldErrors.avatar)}
              className="h-10 font-mono text-xs bg-surface-container-lowest"
            />
            {fieldErrors.avatar && (
              <p className="text-xs text-error font-medium">{fieldErrors.avatar}</p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="student-name" className="text-xs font-semibold text-on-surface">
              Full Name
            </Label>
            <Input
              id="student-name"
              type="text"
              value={name}
              onChange={(e) => setNameInput(e.target.value)}
              aria-invalid={Boolean(fieldErrors.name)}
              className="h-10 bg-surface-container-lowest"
            />
            {fieldErrors.name && (
              <p className="text-xs text-error font-medium">{fieldErrors.name}</p>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="student-phone" className="text-xs font-semibold text-on-surface">
              Phone Number
            </Label>
            <Input
              id="student-phone"
              type="tel"
              placeholder="+1 (415) 555-0194"
              value={phone}
              onChange={(e) => setPhoneInput(e.target.value)}
              aria-invalid={Boolean(fieldErrors.phone)}
              className="h-10 font-mono text-sm bg-surface-container-lowest"
            />
            {fieldErrors.phone && (
              <p className="text-xs text-error font-medium">{fieldErrors.phone}</p>
            )}
          </div>
        </div>

        <div className="pt-2">
          <Button
            type="submit"
            disabled={updateMutation.isPending}
            className="h-10 px-5 font-semibold text-sm shadow-xs"
          >
            {updateMutation.isPending && (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            )}
            Save Profile
          </Button>
        </div>
      </form>
    </div>
  );
}
