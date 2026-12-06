import { z } from "zod";

const TIME_HH_MM_REGEX = /^([01]\d|2[0-3]):([0-5]\d)$/;

export function timeToMinutes(time: string): number {
  const [h, m] = time.split(":").map(Number);
  if (Number.isNaN(h) || Number.isNaN(m)) return -1;
  return h * 60 + m;
}

export const loginSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address."),
  password: z.string().min(1, "Password is required."),
});

export type LoginFormValues = z.infer<typeof loginSchema>;

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Full name must be at least 2 characters.").max(100),
  email: z.string().trim().email("Please enter a valid email address."),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .max(128, "Password is too long."),
  role: z.enum(["STUDENT", "TUTOR"], {
    message: "Please select Student or Tutor.",
  }),
});

export type RegisterFormValues = z.infer<typeof registerSchema>;

export const bookingSchema = z
  .object({
    subject: z.string().trim().min(1, "Please select a subject."),
    sessionDate: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Please pick a valid session date."),
    startTime: z
      .string()
      .regex(TIME_HH_MM_REGEX, "Start time must be in HH:mm format."),
    endTime: z
      .string()
      .regex(TIME_HH_MM_REGEX, "End time must be in HH:mm format."),
    notes: z.string().max(500, "Notes cannot exceed 500 characters.").optional(),
  })
  .refine(
    (data) => timeToMinutes(data.endTime) > timeToMinutes(data.startTime),
    {
      message: "End time must be after start time.",
      path: ["endTime"],
    }
  );

export type BookingFormValues = z.infer<typeof bookingSchema>;

export const reviewSchema = z.object({
  rating: z
    .number()
    .int()
    .min(1, "Please select a rating between 1 and 5 stars.")
    .max(5, "Rating cannot exceed 5 stars."),
  comment: z
    .string()
    .trim()
    .min(3, "Please share a short comment (at least 3 characters).")
    .max(1000, "Comment cannot exceed 1000 characters."),
});

export type ReviewFormValues = z.infer<typeof reviewSchema>;

export const studentProfileSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters.").max(100),
  phone: z.string().trim().max(30, "Phone number is too long.").optional().or(z.literal("")),
  avatar: z
    .string()
    .trim()
    .url("Please enter a valid image URL.")
    .optional()
    .or(z.literal("")),
});

export type StudentProfileFormValues = z.infer<typeof studentProfileSchema>;

export const tutorProfileSchema = z.object({
  categoryId: z.string().min(1, "Please select a subject category."),
  headline: z
    .string()
    .trim()
    .min(5, "Headline must be at least 5 characters.")
    .max(160, "Headline cannot exceed 160 characters."),
  bio: z
    .string()
    .trim()
    .min(20, "Bio must be at least 20 characters.")
    .max(2000, "Bio cannot exceed 2000 characters."),
  hourlyRate: z
    .number({ message: "Hourly rate must be a valid number." })
    .min(0, "Hourly rate must be 0 or higher.")
    .max(10000, "Hourly rate seems too high."),
  experienceYears: z
    .number({ message: "Experience years must be a valid number." })
    .int("Experience years must be a whole number.")
    .min(0, "Experience years cannot be negative.")
    .max(80, "Please enter a valid number of years."),
  subjects: z
    .string()
    .trim()
    .min(2, "Please enter at least one subject (comma-separated)."),
});

export type TutorProfileFormValues = z.infer<typeof tutorProfileSchema>;

export const availabilitySlotSchema = z
  .object({
    day: z.string().min(1, "Please select a day of the week."),
    startTime: z
      .string()
      .regex(TIME_HH_MM_REGEX, "Start time must be in HH:mm format."),
    endTime: z
      .string()
      .regex(TIME_HH_MM_REGEX, "End time must be in HH:mm format."),
  })
  .refine(
    (data) => timeToMinutes(data.endTime) > timeToMinutes(data.startTime),
    {
      message: "End time must be after start time.",
      path: ["endTime"],
    }
  );

export type AvailabilitySlotFormValues = z.infer<typeof availabilitySlotSchema>;

export const categorySchema = z.object({
  name: z.string().trim().min(2, "Category name must be at least 2 characters.").max(80),
  slug: z
    .string()
    .trim()
    .min(2, "Slug must be at least 2 characters.")
    .regex(/^[a-z0-9-]+$/, "Slug may only contain lowercase letters, numbers, and hyphens."),
  icon: z.string().trim().max(60).optional().or(z.literal("")),
  description: z.string().trim().max(300).optional().or(z.literal("")),
});

export type CategoryFormValues = z.infer<typeof categorySchema>;
