import { api } from "./client";

export type ApiUser = {
  id: string;
  email: string;
  name: string;
  phone?: string;
  role: "customer" | "admin" | "manager";
};

export type AuthResponse = {
  token: string;
  user: ApiUser;
};

export function loginApi(email: string, password: string) {
  return api<AuthResponse>("/auth/login", {
    method: "POST",
    body: { email, password },
  });
}

export function registerApi(payload: {
  email: string;
  password: string;
  name: string;
  phone?: string;
  personalDataConsent: boolean;
}) {
  return api<AuthResponse>("/auth/register", {
    method: "POST",
    body: payload,
  });
}

export function meApi(token: string) {
  return api<{ user: ApiUser }>("/auth/me", { token });
}

export function forgotPasswordApi(email: string, personalDataConsent: boolean) {
  return api<{ message: string; resetUrl?: string; delivery?: string }>(
    "/auth/forgot-password",
    {
      method: "POST",
      body: { email, personalDataConsent },
    }
  );
}

export function resetPasswordApi(token: string, password: string) {
  return api<{ message: string }>("/auth/reset-password", {
    method: "POST",
    body: { token, password },
  });
}

export function changePasswordApi(
  token: string,
  currentPassword: string,
  newPassword: string
) {
  return api<AuthResponse & { message: string }>("/auth/change-password", {
    method: "POST",
    token,
    body: { currentPassword, newPassword },
  });
}
