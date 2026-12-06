"use client";

import { CalendarRange, LayoutDashboard, SquarePen } from "lucide-react";
import { DashboardShell, type DashboardNavItem } from "@/components/shared/dashboard-shell";
import { RoleGuard } from "@/components/shared/role-guard";
import { useAuth } from "@/hooks/use-auth";
import { formatCurrencyExact } from "@/lib/format";

const TUTOR_NAV: DashboardNavItem[] = [
  {
    label: "Overview & Sessions",
    href: "/tutor/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "Availability",
    href: "/tutor/availability",
    icon: CalendarRange,
  },
  {
    label: "Tutor Profile",
    href: "/tutor/profile",
    icon: SquarePen,
  },
];

function TutorShellWrapper({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const profile = user?.tutorProfile;
  const subtitle = profile
    ? `${formatCurrencyExact(profile.hourlyRate)}/hr${profile.category?.name ? ` · ${profile.category.name}` : ""}`
    : user?.email;

  return (
    <DashboardShell
      roleLabel="Tutor"
      navItems={TUTOR_NAV}
      subtitle={subtitle}
    >
      {children}
    </DashboardShell>
  );
}

export default function TutorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RoleGuard allowedRole="TUTOR">
      <TutorShellWrapper>{children}</TutorShellWrapper>
    </RoleGuard>
  );
}
