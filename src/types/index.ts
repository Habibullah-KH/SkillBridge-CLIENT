export type UserRole = "STUDENT" | "TUTOR" | "ADMIN";

export type UserStatus = "ACTIVE" | "BANNED";

export type BookingStatus = "CONFIRMED" | "COMPLETED" | "CANCELLED";

export type SortByOption = "price_asc" | "price_desc" | "rating_desc" | "newest";

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
  meta?: PaginationMeta;
  errors?: Record<string, string[] | string> | Array<{ path?: string; message: string }>;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  icon?: string | null;
  tutorCount?: number;
  _count?: {
    tutors?: number;
    tutorProfiles?: number;
  };
  createdAt?: string;
  updatedAt?: string;
}

export interface AvailabilitySlot {
  id?: string;
  day: string;
  startTime: string;
  endTime: string;
}

export interface Review {
  id: string;
  bookingId?: string;
  studentId?: string;
  tutorId?: string;
  rating: number;
  comment?: string | null;
  createdAt: string;
  student?: {
    id?: string;
    name: string;
    avatar?: string | null;
    image?: string | null;
  };
}

export interface TutorProfile {
  id: string;
  userId: string;
  categoryId: string;
  headline: string;
  bio: string;
  hourlyRate: number;
  experienceYears: number;
  subjects: string[];
  isFeatured?: boolean;
  featured?: boolean;
  averageRating?: number;
  rating?: number;
  totalReviews?: number;
  reviewCount?: number;
  user?: {
    id: string;
    name: string;
    email?: string;
    avatar?: string | null;
    image?: string | null;
    status?: UserStatus;
  };
  category?: Category;
  availability?: AvailabilitySlot[];
  availabilitySlots?: AvailabilitySlot[];
  reviews?: Review[];
  createdAt?: string;
  updatedAt?: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  emailVerified?: boolean;
  phone?: string | null;
  avatar?: string | null;
  image?: string | null;
  tutorProfile?: TutorProfile | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface Booking {
  id: string;
  studentId: string;
  tutorId: string;
  subject: string;
  sessionDate: string;
  startTime: string;
  endTime: string;
  totalPrice: number;
  status: BookingStatus;
  notes?: string | null;
  student?: {
    id?: string;
    name: string;
    email?: string;
    avatar?: string | null;
    image?: string | null;
  };
  tutor?: {
    id?: string;
    userId?: string;
    headline?: string;
    hourlyRate?: number;
    user?: {
      id?: string;
      name: string;
      email?: string;
      avatar?: string | null;
      image?: string | null;
    };
  };
  review?: Review | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface TutorDashboardStats {
  totalSessions: number;
  completedSessions: number;
  upcomingSessions: number;
  cancelledSessions?: number;
  totalEarnings: number;
  averageRating: number;
  totalReviews?: number;
}

export interface AdminStats {
  totalUsers: number;
  totalStudents: number;
  totalTutors: number;
  totalCategories: number;
  totalBookings: number;
  confirmedBookings: number;
  completedBookings: number;
  cancelledBookings: number;
  grossBookingValue: number;
}

export interface TutorQueryParams {
  search?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  featured?: boolean;
  sortBy?: SortByOption;
  page?: number;
  limit?: number;
}
