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
import { ApiUser, changePasswordApi, loginApi, logoutApi, meApi, registerApi } from "@/shared/api/auth";
import { ApiError } from "@/shared/api/client";

const SESSION_FLAG = "session";

type AuthSnapshot = {
  user: ApiUser | null;
  token: string | null;
  ready: boolean;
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
  }) => Promise<{ ok: boolean; error?: string }>;
  logout: () => void;
  changePassword: (
    currentPassword: string,
    newPassword: string
  ) => Promise<{ ok: boolean; error?: string }>;
}

const AuthContext = createContext<AuthContextValue | null>(null);
const SERVER_AUTH: AuthSnapshot = { user: null, token: null, ready: false };

let authSnapshot: AuthSnapshot = SERVER_AUTH;
let authHydrated = false;
const authListeners = new Set<() => void>();

function emitAuth() {
  authListeners.forEach((listener) => listener());
}

function clearLegacyToken() {
  try {
    localStorage.removeItem("eco_token");
    localStorage.removeItem("eco_user");
  } catch {
    /* ignore */
  }
}

function subscribeAuth(listener: () => void) {
  authListeners.add(listener);
  return () => {
    authListeners.delete(listener);
  };
}

function getAuthSnapshot() {
  if (!authHydrated) {
    clearLegacyToken();
    authSnapshot = SERVER_AUTH;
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
  clearLegacyToken();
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
    if (snapshot.ready) return;
    let cancelled = false;
    meApi()
      .then((res) => {
        if (!cancelled) writeAuth({ token: SESSION_FLAG, user: res.user, ready: true });
      })
      .catch(() => {
        if (!cancelled) writeAuth({ user: null, token: null, ready: true });
      });
    return () => {
      cancelled = true;
    };
  }, [snapshot.ready]);

  const login = useCallback(async (email: string, password: string) => {
    try {
      const res = await loginApi(email, password);
      writeAuth({ token: SESSION_FLAG, user: res.user, ready: true });
      return { ok: true };
    } catch (e) {
      const msg = e instanceof ApiError ? e.message : "Ошибка входа";
      return { ok: false, error: msg };
    }
  }, []);

  const register = useCallback(
    async (data: { email: string; password: string; name: string; phone?: string }) => {
      try {
        const res = await registerApi(data);
        writeAuth({ token: SESSION_FLAG, user: res.user, ready: true });
        return { ok: true };
      } catch (e) {
        const msg = e instanceof ApiError ? e.message : "Ошибка регистрации";
        return { ok: false, error: msg };
      }
    },
    []
  );

  const logout = useCallback(() => {
    writeAuth({ user: null, token: null, ready: true });
    void logoutApi().catch(() => {
      /* cookie could already be gone */
    });
  }, []);

  const changePassword = useCallback(
    async (currentPassword: string, newPassword: string) => {
      if (!snapshot.token) return { ok: false, error: "Нужно войти" };
      try {
        const res = await changePasswordApi(currentPassword, newPassword);
        writeAuth({ token: SESSION_FLAG, user: res.user, ready: true });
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
      loading: !isClient || !snapshot.ready,
      login,
      register,
      logout,
      changePassword,
    }),
    [snapshot.user, snapshot.token, snapshot.ready, isClient, login, register, logout, changePassword]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
