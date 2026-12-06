"use client";

import { useCallback } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { authApi, ApiError } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import type { User, UserRole } from "@/types";

export const AUTH_QUERY_KEY = ["auth", "me"] as const;

export function getDashboardPathForRole(role?: UserRole): string {
  switch (role) {
    case "ADMIN":
      return "/admin";
    case "TUTOR":
      return "/tutor/dashboard";
    case "STUDENT":
    default:
      return "/dashboard";
  }
}

export function useAuth() {
  const queryClient = useQueryClient();
  const router = useRouter();

  const query = useQuery<User | null>({
    queryKey: AUTH_QUERY_KEY,
    queryFn: async () => {
      try {
        const res = await authApi.getMe();
        return res.data ?? null;
      } catch (err) {
        if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
          // Check Better Auth session fallback if /api/auth/me returned 403 due to BANNED status
          if (err.status === 403 && err.message.toLowerCase().includes("ban")) {
            const sessionRes = await authClient.getSession();
            const sessionUser = sessionRes.data?.user as Partial<User> | undefined;
            if (sessionUser?.id) {
              return {
                id: sessionUser.id,
                name: sessionUser.name || "User",
                email: sessionUser.email || "",
                role: (sessionUser.role as UserRole) || "STUDENT",
                status: "BANNED",
              };
            }
          }
          return null;
        }
        // Fallback to Better Auth session if /api/auth/me is unavailable
        try {
          const sessionRes = await authClient.getSession();
          const sessionUser = sessionRes.data?.user as Partial<User> | undefined;
          if (!sessionUser?.id) return null;
          return {
            id: sessionUser.id,
            name: sessionUser.name || "User",
            email: sessionUser.email || "",
            role: (sessionUser.role as UserRole) || "STUDENT",
            status: (sessionUser.status as User["status"]) || "ACTIVE",
            emailVerified: sessionUser.emailVerified,
            image: sessionUser.image,
          };
        } catch {
          return null;
        }
      }
    },
    staleTime: 60 * 1000,
    retry: false,
  });

  const signOut = useCallback(
    async (redirectTo = "/login") => {
      try {
        await authClient.signOut();
      } catch {
        // Proceed with local cache clear even if session already expired
      }
      queryClient.setQueryData(AUTH_QUERY_KEY, null);
      await queryClient.invalidateQueries();
      toast.success("Signed out successfully.");
      router.push(redirectTo);
    },
    [queryClient, router]
  );

  const refreshAuth = useCallback(async () => {
    await queryClient.invalidateQueries({ queryKey: AUTH_QUERY_KEY });
  }, [queryClient]);

  const user = query.data ?? null;

  return {
    user,
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    isAuthenticated: Boolean(user),
    isBanned: user?.status === "BANNED",
    signOut,
    refreshAuth,
  };
}
