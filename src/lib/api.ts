import type {
  AdminStats,
  ApiResponse,
  AvailabilitySlot,
  Booking,
  BookingStatus,
  Category,
  PaginationMeta,
  Review,
  TutorDashboardStats,
  TutorProfile,
  TutorQueryParams,
  User,
  UserRole,
  UserStatus,
} from "@/types";
import { APP_BASE_URL } from "./auth-client";

export class ApiError extends Error {
  status: number;
  details?: unknown;

  constructor(status: number, message: string, details?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.details = details;
  }
}

const DEFAULT_STATUS_MESSAGES: Record<number, string> = {
  400: "Please check the entered details and try again.",
  401: "Please sign in to continue.",
  403: "You do not have permission to perform this action.",
  404: "The requested resource could not be found.",
  409: "A scheduling or resource conflict occurred.",
  500: "Something went wrong on the server. Please try again shortly.",
};

function buildQueryString(
  params?: Record<string, string | number | boolean | undefined | null>,
): string {
  if (!params) return "";
  const sp = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      sp.set(key, String(value));
    }
  });
  const qs = sp.toString();
  return qs ? `?${qs}` : "";
}

export interface NormalizedResult<T> {
  data: T;
  message: string;
  meta?: PaginationMeta;
}

async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
): Promise<NormalizedResult<T>> {
  const baseUrl = typeof window !== "undefined" ? "" : APP_BASE_URL;
  const url = `${baseUrl}${path.startsWith("/") ? path : `/${path}`}`;

  const headers = new Headers(options.headers);
  if (options.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  let response: Response;
  try {
    response = await fetch(url, {
      ...options,
      headers,
      credentials: "include",
    });
  } catch {
    throw new ApiError(
      0,
      "Unable to reach the SkillBridge server. Please check that the API is running.",
    );
  }

  let payload: ApiResponse<T> | null = null;
  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    try {
      payload = (await response.json()) as ApiResponse<T>;
    } catch {
      payload = null;
    }
  }

  if (!response.ok || (payload && payload.success === false)) {
    const serverMessage =
      payload?.message ||
      DEFAULT_STATUS_MESSAGES[response.status] ||
      `Request failed (${response.status}).`;
    throw new ApiError(
      response.status,
      serverMessage,
      payload?.errors ?? payload,
    );
  }

  if (payload && "data" in payload) {
    return {
      data: payload.data as T,
      message: payload.message || "Success",
      meta: payload.meta,
    };
  }

  return {
    data: (payload as unknown as T) ?? (undefined as T),
    message: "Success",
  };
}

export function getErrorMessage(
  error: unknown,
  fallback = "Something went wrong.",
): string {
  if (error instanceof ApiError) return error.message;
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}

export const authApi = {
  getMe: () => apiRequest<User>("/api/auth/me"),
  updateProfile: (body: {
    name?: string;
    phone?: string | null;
    avatar?: string | null;
  }) =>
    apiRequest<User>("/api/users/profile", {
      method: "PATCH",
      body: JSON.stringify(body),
    }),
};

export const publicApi = {
  getCategories: () => apiRequest<Category[]>("/api/categories"),
  getTutors: () => apiRequest<TutorProfile[]>(`/api/tutor`),
  // getTutors: (params?: TutorQueryParams) =>
  //   apiRequest<TutorProfile[]>(
  //     `/api/tutors${buildQueryString(params as Record<string, string | number | boolean | undefined>)}`
  //   ),
  getTutorById: (userId: string) =>
    apiRequest<TutorProfile>(`/api/tutor/${encodeURIComponent(userId)}`),
  getTutorReviews: (id: string, params?: { page?: number; limit?: number }) =>
    apiRequest<Review[]>(
      `/api/tutors/${encodeURIComponent(id)}/reviews${buildQueryString(params)}`,
    ),
};

export const bookingApi = {
  createBooking: (body: {
    tutorId: string;
    subject: string;
    sessionDate: string;
    startTime: string;
    endTime: string;
    notes?: string;
  }) =>
    apiRequest<Booking>("/api/bookings", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  getMyBookings: (params?: {
    status?: BookingStatus | "ALL";
    timeframe?: "upcoming" | "past" | "all";
    page?: number;
    limit?: number;
  }) => {
    const query = {
      status:
        params?.status && params.status !== "ALL" ? params.status : undefined,
      timeframe:
        params?.timeframe && params.timeframe !== "all"
          ? params.timeframe
          : undefined,
      page: params?.page,
      limit: params?.limit,
    };
    return apiRequest<Booking[]>(`/api/bookings${buildQueryString(query)}`);
  },
  getBookingById: (id: string) =>
    apiRequest<Booking>(`/api/bookings/${encodeURIComponent(id)}`),
  updateBookingStatus: (
    id: string,
    status: Extract<BookingStatus, "COMPLETED" | "CANCELLED">,
  ) =>
    apiRequest<Booking>(`/api/bookings/${encodeURIComponent(id)}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }),
};

export const reviewApi = {
  createReview: (body: {
    bookingId: string;
    rating: number;
    comment: string;
  }) =>
    apiRequest<Review>("/api/reviews", {
      method: "POST",
      body: JSON.stringify(body),
    }),
};

export const tutorApi = {
  getDashboard: () => apiRequest<TutorDashboardStats>("/api/tutor/dashboard"),
  upsertProfile: (body: {
    categoryId: string;
    headline: string;
    bio: string;
    hourlyRate: number;
    experienceYears: number;
    subjects: string[];
  }) =>
    apiRequest<TutorProfile>("/api/tutor/profile", {
      method: "PUT",
      body: JSON.stringify(body),
    }),
  updateAvailability: (slots: AvailabilitySlot[]) =>
    apiRequest<AvailabilitySlot[]>("/api/tutor/availability", {
      method: "PUT",
      body: JSON.stringify({ availability: slots }),
    }),
};

export const adminApi = {
  getStats: () => apiRequest<AdminStats>("/api/admin/stats"),
  getUsers: (params?: {
    role?: UserRole | "ALL";
    status?: UserStatus | "ALL";
    search?: string;
    page?: number;
    limit?: number;
  }) =>
    apiRequest<User[]>(
      `/api/admin/users${buildQueryString({
        role: params?.role && params.role !== "ALL" ? params.role : undefined,
        status:
          params?.status && params.status !== "ALL" ? params.status : undefined,
        search: params?.search,
        page: params?.page,
        limit: params?.limit,
      })}`,
    ),
  updateUserStatus: (id: string, status: UserStatus) =>
    apiRequest<User>(`/api/admin/users/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }),
  getBookings: (params?: {
    status?: BookingStatus | "ALL";
    page?: number;
    limit?: number;
  }) =>
    apiRequest<Booking[]>(
      `/api/admin/bookings${buildQueryString({
        status:
          params?.status && params.status !== "ALL" ? params.status : undefined,
        page: params?.page,
        limit: params?.limit,
      })}`,
    ),
  createCategory: (body: {
    name: string;
    slug: string;
    description?: string;
    icon?: string;
  }) =>
    apiRequest<Category>("/api/admin/categories", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  updateCategory: (
    id: string,
    body: {
      name: string;
      slug: string;
      description?: string;
      icon?: string;
    },
  ) =>
    apiRequest<Category>(`/api/admin/categories/${encodeURIComponent(id)}`, {
      method: "PUT",
      body: JSON.stringify(body),
    }),
  deleteCategory: (id: string) =>
    apiRequest<null>(`/api/admin/categories/${encodeURIComponent(id)}`, {
      method: "DELETE",
    }),
  toggleTutorFeatured: (id: string, isFeatured: boolean) =>
    apiRequest<TutorProfile>(`/api/tutors/${encodeURIComponent(id)}/featured`, {
      method: "PATCH",
      body: JSON.stringify({ isFeatured }),
    }),
  deleteTutor: (id: string) =>
    apiRequest<null>(`/api/tutors/${encodeURIComponent(id)}`, {
      method: "DELETE",
    }),
};
