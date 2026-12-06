---
name: "SkillBridge — Modern Ed-Tech Marketplace"
description: "A clean, trustworthy, high-contrast SaaS and tutoring marketplace design system anchored in Indigo (#4F46E5), crisp neutral surfaces, and accessible semantic status tokens."
---

## Overview

SkillBridge is a tutoring marketplace connecting Students, Tutors, and Admins. The visual language is **Corporate / Modern** with **Minimalist** restraint: generous whitespace, crisp white cards over a cool slate-tinted canvas (`#F8FAFC`), subtle hairline borders, and high-contrast dark slate typography (`#0F172A`). Every interactive surface feels dependable, structured, and approachable—balancing warm human trust (tutor profiles, reviews, availability) with SaaS operational clarity (booking flows, KPI dashboards, and admin tables).

## Colors

Indigo (`#4F46E5`) serves as the primary brand accent for primary CTAs, active navigation states, and focus rings, paired with soft indigo tints (`#EEF2FF` / `#E2DFFF`) for category pills and badges. Surfaces stay light and neutral (`#FFFFFF` cards on `#F8FAFC` page canvas) with dark slate ink (`#0F172A`) for effortless readability. Semantic colors are strictly reserved for status communication: Emerald (`#059669`) for `CONFIRMED`, `COMPLETED`, and `ACTIVE` states; Amber (`#D97706`) for rating stars and `FEATURED` badges; and Rose (`#BE0037`) for `CANCELLED`, `BANNED`, and validation errors.

```yaml
colors:
  primary: "#4F46E5"
  on-primary: "#FFFFFF"
  primary-container: "#EEF2FF"
  on-primary-container: "#312E81"
  secondary: "#58579B"
  on-secondary: "#FFFFFF"
  secondary-container: "#E2DFFF"
  on-secondary-container: "#140F54"
  tertiary: "#7E3000"
  on-tertiary: "#FFFFFF"
  tertiary-container: "#FFDBCC"
  on-tertiary-container: "#351000"
  surface: "#F8FAFC"
  surface-container-lowest: "#FFFFFF"
  surface-container-low: "#F1F5F9"
  surface-container: "#E2E8F0"
  surface-container-high: "#CBD5E1"
  on-surface: "#0F172A"
  on-surface-variant: "#475569"
  outline: "#64748B"
  outline-variant: "#E2E8F0"
  success: "#059669"
  on-success: "#1C1C1C"
  success-container: "#ECFDF5"
  on-success-container: "#065F46"
  warning: "#B45309"
  on-warning: "#FFFFFF"
  warning-container: "#FFFBEB"
  on-warning-container: "#78350F"
  star: "#F59E0B"
  error: "#BE0037"
  on-error: "#FFFFFF"
  error-container: "#FFF1F2"
  on-error-container: "#9F1239"
```

## Typography

**Red Hat Text** anchors display headlines and section titles with geometric clarity and approachable warmth. **Instrument Sans** handles all body copy, form labels, and table cells with crisp neo-grotesque legibility. **Red Hat Mono** is reserved for tabular time slots (`09:00–14:00`), hourly rates, and IDs. Levels above `32px` include `-mobile` counterparts for responsive scaling.

```yaml
typography:
  display-lg:
    fontFamily: "Red Hat Text"
    fontSize: 48px
    fontWeight: 700
    lineHeight: 56px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Red Hat Text"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 40px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Red Hat Text"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 44px
    letterSpacing: -0.25px
  headline-lg-mobile:
    fontFamily: "Red Hat Text"
    fontSize: 26px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.15px
  headline-md:
    fontFamily: "Red Hat Text"
    fontSize: 24px
    fontWeight: 700
    lineHeight: 32px
    letterSpacing: -0.1px
  headline-sm:
    fontFamily: "Red Hat Text"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: 0px
  title-lg:
    fontFamily: "Red Hat Text"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 26px
    letterSpacing: 0px
  title-md:
    fontFamily: "Instrument Sans"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Instrument Sans"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Instrument Sans"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  label-md:
    fontFamily: "Instrument Sans"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "Instrument Sans"
    fontSize: 11px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.3px
  mono-md:
    fontFamily: "Red Hat Mono"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0px
```

## Layout & Spacing

SkillBridge uses a **Fixed-Max-Width Grid** (`1280px` container) on desktop with `24px`–`32px` page margins and a **12-column fluid grid** (`16px`–`24px` gutters) that collapses cleanly to 2 columns on tablet (`768px`) and 1 column on mobile (`390px`) with `16px` page margins. Dashboards use a persistent left sidebar (`240px`) on desktop that collapses into a top bar / mobile drawer on smaller viewports. All spacing adheres to a strict `4px` / `8px` scale.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 48px
  page-margin: 24px
```

## Elevation & Depth

Hierarchy is established primarily through **Low-contrast outlines** (`1px solid #E2E8F0` on `#FFFFFF` cards against `#F8FAFC` canvas) paired with subtle **Ambient shadows** (`0 1px 2px rgba(15, 23, 42, 0.04)`) on interactive cards and elevated `0 10px 25px -5px rgba(15, 23, 42, 0.08)` shadows on modals, dropdowns, and sticky booking panels. No heavy drop shadows or glassmorphic blurs are used.

## Shapes

Cards, modals, and form containers use crisp, approachable radii (`12px` for cards, `16px` for featured hero containers and modals, `8px` for buttons and inputs, `9999px` for status badges, subject pills, and user avatars).

```yaml
rounded:
  sm: 4px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Interactions feel crisp, responsive, and dependable. Hover and focus transitions resolve in `150ms` using `ease-out`, while modals and drawers enter over `220ms` with deceleration. Only `transform`, `opacity`, and color properties are animated; `prefers-reduced-motion` is respected.

```yaml
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone of voice**: Trustworthy, encouraging, and clear—never salesy or filled with buzzwords.
- **Capitalisation**: Sentence case for UI labels, navigation items, and table headers; Title Case for brand names and proper subject categories.
- **Terminology**: Use "Session" (not "Appointment" or "Meeting"), "Tutor" (not "Instructor" or "Coach"), "Student" (not "Learner"), and "Hourly Rate" (not "Fee").
- **Button and action labels**: Verb-first outcome labels ("Confirm Booking", "Browse Tutors", "Leave Review", "Mark Completed", "Save Profile").
- **Empty, loading, and error states**: Empty states pair a calm icon, one-sentence explanation, and a single primary CTA. Errors explain what happened and how to fix it inline.
- **Numbers & dates**: All currency (`$45/hr`, `$90.00`), star ratings (`4.9`), and time slots (`09:00–14:00`) use `tabular-nums`.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Table** → `@components/table.html` — `table-standard`, `table-interactive`, `table-selectable`
