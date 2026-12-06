"use client";

import { BarChart3, FolderKanban, GraduationCap, ReceiptText, Users } from "lucide-react";
import { DashboardShell, type DashboardNavItem } from "@/components/shared/dashboard-shell";
import { RoleGuard } from "@/components/shared/role-guard";

const ADMIN_NAV: DashboardNavItem[] = [
  {
    label: "Platform Overview",
    href: "/admin",
    icon: BarChart3,
    exact: true,
  },
  {
    label: "Users",
    href: "/admin/users",
    icon: Users,
  },
  {
    label: "All Bookings",
    href: "/admin/bookings",
    icon: ReceiptText,
  },
  {
    label: "Categories",
    href: "/admin/categories",
    icon: FolderKanban,
  },
  {
    label: "Tutors Moderation",
    href: "/admin/tutors",
    icon: GraduationCap,
  },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <RoleGuard allowedRole="ADMIN">
      <DashboardShell
        roleLabel="Admin"
        roleBadgeTone="warning"
        navItems={ADMIN_NAV}
      >
        {children}
      </DashboardShell>
    </RoleGuard>
  );
}
