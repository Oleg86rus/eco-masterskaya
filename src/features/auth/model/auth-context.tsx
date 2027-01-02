"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
  ReactNode,
} from "react";
import { ApiUser, changePasswordApi, loginApi, meApi, registerApi } from "@/shared/api/auth";
import { ApiError } from "@/shared/api/client";

const TOKEN_KEY = "eco_token";
const USER_KEY = "eco_user";

type AuthSnapshot = {
  user: ApiUser | null;
  token: string | null;
};

interface AuthContextValue {
  user: ApiUser | null;
  token: string | null;
  isAdmin: boolean;
  isAuthenticated: boolean;
  loading: boolean;
  login: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  register: (data: {
    email: string;
    password: string;
    name: string;
    phone?: string;
    personalDataConsent: boolean;
  }) => Promise<{ ok: boolean; error?: string }>;
  logout: () => void;
  changePassword: (
    currentPassword: string,
    newPassword: string
  ) => Promise<{ ok: boolean; error?: string }>;
}

const AuthContext = createContext<AuthContextValue | null>(null);
const SERVER_AUTH: AuthSnapshot = { user: null, token: null };

let authSnapshot: AuthSnapshot = SERVER_AUTH;
let authHydrated = false;
const authListeners = new Set<() => void>();

function emitAuth() {
  authListeners.forEach((listener) => listener());
}

function readStoredAuth(): AuthSnapshot {
  try {
    const token = localStorage.getItem(TOKEN_KEY);
    const rawUser = localStorage.getItem(USER_KEY);
    if (token && rawUser) {
      return { token, user: JSON.parse(rawUser) as ApiUser };
    }
  } catch {
    /* ignore broken storage */
  }
  return SERVER_AUTH;
}

function subscribeAuth(listener: () => void) {
  authListeners.add(listener);
  return () => {
    authListeners.delete(listener);
  };
}

function getAuthSnapshot() {
  if (!authHydrated) {
    authSnapshot = readStoredAuth();
    authHydrated = true;
  }
  return authSnapshot;
}

function getServerAuthSnapshot() {
  return SERVER_AUTH;
}

function writeAuth(next: AuthSnapshot) {
  authSnapshot = next;
  authHydrated = true;
  try {
    if (next.token && next.user) {
      localStorage.setItem(TOKEN_KEY, next.token);
      localStorage.setItem(USER_KEY, JSON.stringify(next.user));
    } else {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
    }
  } catch {
    /* ignore */
  }
  emitAuth();
}

function subscribeClient() {
  return () => {};
}

function getClientSnapshot() {
  return true;
}

function getServerClientSnapshot() {
  return false;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const snapshot = useSyncExternalStore(subscribeAuth, getAuthSnapshot, getServerAuthSnapshot);
  const isClient = useSyncExternalStore(subscribeClient, getClientSnapshot, getServerClientSnapshot);

  useEffect(() => {
    if (!snapshot.token) return;
    let cancelled = false;
    meApi(snapshot.token)
      .then((res) => {
        if (!cancelled) writeAuth({ token: snapshot.token, user: res.user });
      })
      .catch(() => {
        if (!cancelled) writeAuth(SERVER_AUTH);
      });
    return () => {
      cancelled = true;
    };
  }, [snapshot.token]);

  const login = useCallback(async (email: string, password: string) => {
    try {
      const res = await loginApi(email, password);
      writeAuth({ token: res.token, user: res.user });
      return { ok: true };
    } catch (e) {
      const msg = e instanceof ApiError ? e.message : "Ошибка входа";
      return { ok: false, error: msg };
    }
  }, []);

  const register = useCallback(
    async (data: {
      email: string;
      password: string;
      name: string;
      phone?: string;
      personalDataConsent: boolean;
    }) => {
      try {
        const res = await registerApi(data);
        writeAuth({ token: res.token, user: res.user });
        return { ok: true };
      } catch (e) {
        const msg = e instanceof ApiError ? e.message : "Ошибка регистрации";
        return { ok: false, error: msg };
      }
    },
    []
  );

  const logout = useCallback(() => {
    writeAuth(SERVER_AUTH);
  }, []);

  const changePassword = useCallback(
    async (currentPassword: string, newPassword: string) => {
      if (!snapshot.token) return { ok: false, error: "Нужно войти" };
      try {
        const res = await changePasswordApi(snapshot.token, currentPassword, newPassword);
        writeAuth({ token: res.token, user: res.user });
        return { ok: true };
      } catch (e) {
        const msg = e instanceof ApiError ? e.message : "Не удалось сменить пароль";
        return { ok: false, error: msg };
      }
    },
    [snapshot.token]
  );

  const value = useMemo(
    () => ({
      user: snapshot.user,
      token: snapshot.token,
      isAdmin: snapshot.user?.role === "admin" || snapshot.user?.role === "manager",
      isAuthenticated: !!snapshot.user && !!snapshot.token,
      loading: !isClient,
      login,
      register,
      logout,
      changePassword,
    }),
    [snapshot.user, snapshot.token, isClient, login, register, logout, changePassword]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
