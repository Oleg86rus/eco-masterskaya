import { api } from "./client";

export type ApiUser = {
  id: string;
  email: string;
  name: string;
  phone?: string;
  role: "customer" | "admin" | "manager";
};

export type AuthResponse = {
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
}) {
  return api<AuthResponse>("/auth/register", {
    method: "POST",
    body: payload,
  });
}

export function meApi() {
  return api<{ user: ApiUser }>("/auth/me");
}

export function logoutApi() {
  return api<{ message: string }>("/auth/logout", { method: "POST" });
}

export function forgotPasswordApi(email: string) {
  return api<{ message: string }>("/auth/forgot-password", {
    method: "POST",
    body: { email },
  });
}

export function resetPasswordApi(token: string, password: string) {
  return api<{ message: string }>("/auth/reset-password", {
    method: "POST",
    body: { token, password },
  });
}

export function changePasswordApi(currentPassword: string, newPassword: string) {
  return api<AuthResponse & { message?: string }>("/auth/change-password", {
    method: "POST",
    body: { currentPassword, newPassword },
  });
}
