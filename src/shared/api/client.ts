/**
 * HTTP-клиент к backend API.
 * Сессия передаётся cookie (credentials), а не токеном из localStorage.
 */

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

type RequestOptions = {
  method?: string;
  body?: unknown;
  token?: string | null;
  /** Не бросать ошибку на 4xx — вернуть null data */
  silent?: boolean;
};

export async function api<T = unknown>(
  path: string,
  options: RequestOptions = {}
): Promise<T> {
  const { method = "GET", body, silent } = options;

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers,
    credentials: "include",
    body: body !== undefined ? JSON.stringify(body) : undefined,
    cache: "no-store",
  });

  const text = await res.text();
  let data: unknown = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = { message: text };
  }

  if (!res.ok) {
    const message =
      (data as { message?: string })?.message || `Ошибка ${res.status}`;
    if (silent) throw new ApiError(res.status, message);
    throw new ApiError(res.status, message);
  }

  return data as T;
}

export { API_URL };
