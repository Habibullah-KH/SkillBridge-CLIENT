# SkillBridge — Frontend Client Requirements Specification (`requirement.md`)

## 1. Project Overview & Goals
SkillBridge is a full-stack tutoring marketplace connecting learners with expert tutors (**"Connect with Expert Tutors, Learn Anything"**)[cite: 1]. The frontend client provides a responsive, intuitive web interface for three user roles—**Student**, **Tutor**, and **Admin**—as well as unauthenticated **Public** visitors[cite: 1].

### Core Frontend Objectives
* Deliver fast tutor discovery with search, category filtering, price/rating filters, sorting, and pagination[cite: 1].
* Support email/password authentication, email verification flow, and role-aware session handling via **Better Auth** and the backend API[cite: 1].
* Provide dedicated, role-protected workspaces for **Students**, **Tutors**, and **Admins**[cite: 1].
* Handle loading states, empty states, form validation, and clear API error messages consistently[cite: 1].

---

## 2. User Roles, Permissions & Access Control

| Role | Registration / Entry | Account Status Handling | Frontend Access & Capabilities |
| :--- | :--- | :--- | :--- |
| **Public (Guest)** | Unauthenticated visitor | N/A | View landing page (`/`), browse/search/filter tutors (`/tutors`), view tutor profile & reviews (`/tutors/:id`), sign in (`/login`), sign up (`/register`), verify email (`/verify-email`)[cite: 1]. |
| **`STUDENT`** | Self-registered via `/register` (`role: "STUDENT"`)[cite: 1] | If banned (`status === "BANNED"`), block access/session and display clear account-banned notice[cite: 1]. | Everything in Public + book tutoring sessions, view upcoming/past bookings, cancel `CONFIRMED` bookings, submit reviews on `COMPLETED` sessions, manage profile[cite: 1]. |
| **`TUTOR`** | Self-registered via `/register` (`role: "TUTOR"`)[cite: 1] | If banned (`status === "BANNED"`), block access/session and display clear account-banned notice[cite: 1]. | Everything in Public + create/update tutor profile & subjects, configure weekly availability slots, view teaching sessions & dashboard stats, mark `CONFIRMED` sessions as `COMPLETED`[cite: 1]. |
| **`ADMIN`** | Database-seeded only (no admin option on public `/register`)[cite: 1] | Full administrative access | Access `/admin` routes + view platform statistics, view/search/filter users, ban/unban users (cannot ban self), view all bookings, create/edit/delete categories, toggle featured tutors / moderate profiles[cite: 1]. |

### Route Guard Rules
* **Unauthenticated visitors** hitting private routes (`/dashboard/*`, `/tutor/*`, `/admin/*`) must be redirected to `/login` (preserving return URL where helpful)[cite: 1].
* **Authenticated users** hitting a route restricted to another role (e.g., a `STUDENT` visiting `/tutor/dashboard` or `/admin`, or a `TUTOR` visiting `/admin`) must receive a `403` / Forbidden state or be redirected to their own role dashboard[cite: 1].
* **Banned users** (`status === "BANNED"`) must be signed out / blocked from protected actions with a clear message[cite: 1].

---

## 3. Pages & Routes Specification

### 3.1 Public Routes
| Route | Page Name | Key UI & Functional Requirements |
| :--- | :--- | :--- |
| `/` | **Home / Landing** | Hero section with quick search/CTA, subject category highlights (`GET /api/categories`), featured tutors showcase (`GET /api/tutors?featured=true`), how it works (Student & Tutor journeys), and footer[cite: 1]. |
| `/tutors` | **Browse Tutors** | Search input (`search`), category filter (`category`), price range (`minPrice`, `maxPrice`), minimum rating (`minRating`), sort selector (`sortBy`: `price_asc`, `price_desc`, `rating_desc`, `newest`), pagination (`page`, `limit`), and tutor cards linking to `/tutors/:id`[cite: 1]. |
| `/tutors/:id` | **Tutor Profile & Booking** | Displays tutor headline, bio, hourly rate, experience years, subjects, category, weekly availability slots, student reviews list (`GET /api/tutors/:id/reviews`), and booking form/modal for `STUDENT` users[cite: 1]. |
| `/login` | **Login** | Email & password sign-in form; handles unverified email prompts/messages and redirects authenticated users to their role-appropriate dashboard[cite: 1]. |
| `/register` | **Register** | Sign-up form with `name`, `email`, `password`, and role selector (`STUDENT` or `TUTOR` only—never `ADMIN`); informs user to verify email if email verification is required[cite: 1]. |
| `/verify-email` | **Verify Email** | Handles verification token from email link (`?token=...`) and displays verification success or resend/retry guidance[cite: 1]. |

### 3.2 Student Routes (Private — `STUDENT`)
| Route | Page Name | Key UI & Functional Requirements |
| :--- | :--- | :--- |
| `/dashboard` | **Student Dashboard** | Overview of upcoming and past sessions, quick booking shortcuts, and recent activity[cite: 1]. |
| `/dashboard/bookings` | **My Bookings** | Filter bookings by status (`ALL`, `CONFIRMED`, `COMPLETED`, `CANCELLED`) and timeframe (`upcoming`, `past`); allow cancelling `CONFIRMED` bookings and opening the **Leave Review** modal/form for `COMPLETED` bookings that do not yet have a review[cite: 1]. |
| `/dashboard/profile` | **Student Profile** | View and update basic profile information (`name`, `phone`, `avatar` / `image`)[cite: 1]. |

### 3.3 Tutor Routes (Private — `TUTOR`)
| Route | Page Name | Key UI & Functional Requirements |
| :--- | :--- | :--- |
| `/tutor/dashboard` | **Tutor Dashboard** | Displays tutor metrics (total sessions, completed sessions, upcoming sessions, total earnings, average rating) and teaching session list with action to mark `CONFIRMED` bookings as `COMPLETED`[cite: 1]. |
| `/tutor/availability` | **Availability Management** | Interactive editor to add, edit, and remove weekly availability slots (`day`, `startTime`, `endTime` in `HH:mm` format with `startTime < endTime`) and save via `PUT /api/tutor/availability`[cite: 1]. |
| `/tutor/profile` | **Tutor Profile** | Create or update tutor profile (`categoryId`, `headline`, `bio`, `hourlyRate`, `experienceYears`, `subjects`); displays prompt/banner when profile is not yet created[cite: 1]. |

### 3.4 Admin Routes (Private — `ADMIN`)
| Route | Page Name | Key UI & Functional Requirements |
| :--- | :--- | :--- |
| `/admin` | **Admin Dashboard** | Platform-wide KPI cards and summary metrics (total users, students, tutors, categories, bookings by status, gross booking value)[cite: 1]. |
| `/admin/users` | **User Management** | Searchable, filterable (`role`, `status`) table of users with **Ban / Unban** action (`PATCH /api/admin/users/:id`), preventing self-banning[cite: 1]. |
| `/admin/bookings` | **All Bookings** | Platform-wide booking table filterable by `status` and paginated (`page`, `limit`) showing student, tutor, subject, date/time, price, and status[cite: 1]. |
| `/admin/categories` | **Category Management** | Full CRUD UI for subject categories: create (`name`, `slug`, `description`, `icon`), edit, and delete (handling in-use category errors cleanly)[cite: 1]. |

---

## 4. Core User Flows & Business Logic Alignment

1. **Registration & Email Verification**
   * User selects `STUDENT` or `TUTOR` on `/register` and submits `name`, `email`, `password`, and `role`[cite: 1].
   * Frontend displays clear feedback if email verification is required before signing in, and provides a `/verify-email` screen to complete verification[cite: 1].
2. **Session & Auth State Hydration**
   * Frontend sends credentials/cookies (`credentials: "include"` / `withCredentials: true`) with requests to the backend API[cite: 1].
   * On app load and after auth changes, fetch current session/user (`GET /api/auth/get-session` and/or `GET /api/auth/me`) so `user.id`, `user.role`, `user.status`, and `tutorProfile` are available globally[cite: 1].
3. **Tutor Profile Setup**
   * Newly registered `TUTOR` accounts may not have a `TutorProfile` row until they complete `/tutor/profile`[cite: 1].
   * Show clear onboarding guidance on `/tutor/dashboard` and `/tutor/profile` prompting them to select a category (`GET /api/categories`), set `hourlyRate`, `headline`, `bio`, and `subjects`[cite: 1].
4. **Instant Session Booking**
   * On `/tutors/:id`, a `STUDENT` selects `subject`, `sessionDate` (`YYYY-MM-DD`), `startTime` (`HH:mm`), `endTime` (`HH:mm`), and optional `notes`[cite: 1].
   * Preview estimated price (`hourlyRate * durationInHours`) on the client for UX, while treating server-calculated `totalPrice` as authoritative[cite: 1].
   * Prevent students from booking their own tutor profile if applicable, and surface clear messages for `409 Conflict` (overlapping slot), availability mismatches, or `400` validation errors[cite: 1].
5. **Booking Lifecycle & Post-Session Review**
   * `CONFIRMED` bookings can be marked `COMPLETED` by the assigned `TUTOR` (or `ADMIN`) or `CANCELLED` by the booking `STUDENT` (or `ADMIN`)[cite: 1].
   * `COMPLETED` and `CANCELLED` are terminal states—hide or disable invalid status transitions in the UI[cite: 1].
   * Students can submit a review (`rating` `1–5`, `comment`) only for their own `COMPLETED` bookings that do not already have a review; afterward, refresh the booking and tutor rating/reviews[cite: 1].

---

## 5. Backend API Integration Contract

### Base Configuration & Conventions
* **Base URL:** Configured via environment variable (e.g., `NEXT_PUBLIC_API_URL` or `VITE_API_URL`, pointing to `http://localhost:5000`)[cite: 1].
* **Cookies / CORS:** Always include credentials (`credentials: "include"`) on cross-origin/API requests so Better Auth session cookies are sent and received[cite: 1].
* **Standard Response Shape:** Expect `{ success: boolean, message: string, data?: ..., meta?: { page, limit, total, totalPages } }` on custom API routes, and handle standard HTTP error codes (`400`, `401`, `403`, `404`, `409`, `500`) gracefully[cite: 1].

### Endpoints Used by Frontend
* **Authentication & Profile:**
  * Better Auth email sign-up (`/api/auth/sign-up/email`), sign-in (`/api/auth/sign-in/email`), sign-out (`/api/auth/sign-out`), session lookup (`/api/auth/get-session`)[cite: 1].
  * `GET /api/auth/me` — Fetch current authenticated user (including `tutorProfile` if `TUTOR`)[cite: 1].
  * `PATCH /api/users/profile` — Update `name`, `phone`, `avatar`[cite: 1].
* **Public Discovery:**
  * `GET /api/categories` — Fetch categories for filters, home page, and tutor profile form[cite: 1].
  * `GET /api/tutors` — Fetch filtered, sorted, paginated tutors (`search`, `category`, `minPrice`, `maxPrice`, `minRating`, `featured`, `sortBy`, `page`, `limit`)[cite: 1].
  * `GET /api/tutors/:id` — Fetch single tutor profile, category, availability, and reviews[cite: 1].
  * `GET /api/tutors/:id/reviews` — Fetch paginated reviews for a tutor (`page`, `limit`)[cite: 1].
* **Tutor Management:**
  * `PUT /api/tutor/profile` — Create or update tutor profile[cite: 1].
  * `PUT /api/tutor/availability` — Update tutor availability slots[cite: 1].
  * `GET /api/tutor/dashboard` — Fetch tutor statistics/metrics[cite: 1].
* **Bookings:**
  * `POST /api/bookings` — Create a new `CONFIRMED` booking[cite: 1].
  * `GET /api/bookings` — Fetch current user's bookings (`status`, `timeframe`)[cite: 1].
  * `GET /api/bookings/:id` — Fetch single booking details[cite: 1].
  * `PATCH /api/bookings/:id/status` — Transition booking to `COMPLETED` or `CANCELLED`[cite: 1].
* **Reviews:**
  * `POST /api/reviews` — Submit a review (`bookingId`, `rating`, `comment`)[cite: 1].
* **Admin Operations:**
  * `GET /api/admin/stats` — Platform statistics[cite: 1].
  * `GET /api/admin/users` — List users (`role`, `status`, `search`, `page`, `limit`)[cite: 1].
  * `PATCH /api/admin/users/:id` — Update user status (`ACTIVE` / `BANNED`)[cite: 1].
  * `GET /api/admin/bookings` — List all bookings (`status`, `page`, `limit`)[cite: 1].
  * `POST /api/admin/categories`, `PUT /api/admin/categories/:id`, `DELETE /api/admin/categories/:id` — Category CRUD[cite: 1].
  * `PATCH /api/tutors/:id/featured` and `DELETE /api/tutors/:id` — Optional admin tutor moderation actions if enabled on backend[cite: 1].

---

## 6. UI/UX, State Management & Technical Requirements

* **Responsive Design:** Mobile-first layout supporting mobile, tablet, and desktop viewports with clean navigation and accessible forms/modals.
* **Data Fetching & Caching:** Use a dedicated API client layer + server-state/data-fetching library (e.g., TanStack Query or framework data loaders) to manage loading, caching, mutations, and cache invalidation after bookings, reviews, profile updates, and admin actions.
* **Form Validation:** Validate required fields, email format, password strength, hourly rate (`>= 0`), rating (`1–5`), and time slots (`HH:mm`, `endTime > startTime`) before submitting, while also displaying server validation/conflict messages.
* **Environment Variables (`.env.example`):**
  ```env
  NEXT_PUBLIC_API_URL=http://localhost:5000
  NEXT_PUBLIC_APP_URL=http://localhost:3000