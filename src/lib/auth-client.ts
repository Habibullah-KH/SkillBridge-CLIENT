import { createAuthClient } from "better-auth/react";
import type { UserRole } from "@/types";

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "https://skill-bridge-server-xi.vercel.app";

export const APP_BASE_URL =
  process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

export function getAppOrigin(): string {
  return typeof window !== "undefined" ? window.location.origin : APP_BASE_URL;
}

export const authClient = createAuthClient({
  baseURL: getAppOrigin(),
  fetchOptions: {
    credentials: "include",
  },
});

export interface SignUpInput {
  name: string;
  email: string;
  password: string;
  role: Extract<UserRole, "STUDENT" | "TUTOR">;
}

export async function signUpEmailWithRole(input: SignUpInput) {
  const payload = {
    name: input.name,
    email: input.email,
    password: input.password,
    role: input.role,
    callbackURL: `${getAppOrigin()}/verify-email`,
  };

  return authClient.signUp.email(
    payload as Parameters<typeof authClient.signUp.email>[0]
  );
}
