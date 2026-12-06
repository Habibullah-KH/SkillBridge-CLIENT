"use client";

import { CalendarDays, LayoutDashboard, Search, User } from "lucide-react";
import { DashboardShell, type DashboardNavItem } from "@/components/shared/dashboard-shell";
import { RoleGuard } from "@/components/shared/role-guard";

const STUDENT_NAV: DashboardNavItem[] = [
  {
    label: "Overview",
    href: "/dashboard",
    icon: LayoutDashboard,
    exact: true,
  },
  {
    label: "My Bookings",
    href: "/dashboard/bookings",
    icon: CalendarDays,
  },
  {
    label: "Profile Settings",
    href: "/dashboard/profile",
    icon: User,
  },
  {
    label: "Browse Tutors",
    href: "/tutors",
    icon: Search,
  },
];

export default function StudentDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RoleGuard allowedRole="STUDENT">
      <DashboardShell roleLabel="Student" navItems={STUDENT_NAV}>
        {children}
      </DashboardShell>
    </RoleGuard>
  );
}
