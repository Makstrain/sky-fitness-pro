// src/api/client.ts

import type { ApiError } from "./types";

import { API_URL } from './env';

const BASE_URL = API_URL;
const TIMEOUT_MS = 15000;

interface RequestOptions extends RequestInit {
  params?: Record<string, string | number | boolean>;
}

function buildUrl(path: string, params?: RequestOptions["params"]): string {
  const base = BASE_URL.replace(/\/$/, "");
  const cleanPath = path.replace(/^\//, "");
  const url = new URL(`${base}/${cleanPath}`);

  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      url.searchParams.append(key, String(value));
    });
  }
  return url.toString();
}

export async function request<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const { params, headers, ...rest } = options;

  const token = localStorage.getItem("token");

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), TIMEOUT_MS);

  let response: Response;
  try {
    response = await fetch(buildUrl(path, params), {
      ...rest,
      signal: controller.signal,
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...headers,
      },
    });
  } catch (err: any) {
    // AbortError — таймаут
    if (err?.name === "AbortError") {
      const error: ApiError = { message: "Превышено время ожидания запроса" };
      throw error;
    }
    const error: ApiError = { message: err?.message || "Сетевая ошибка" };
    throw error;
  } finally {
    clearTimeout(timeoutId);
  }

  // 401 — сессия истекла: чистим токен/пользователя
  if (response.status === 401) {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    const error: ApiError = {
      message: "Сессия истекла. Войдите заново.",
      status: 401,
    };
    throw error;
  }

  if (!response.ok) {
    let message = `Ошибка ${response.status}`;
    try {
      const data = (await response.json()) as { message?: string };
      if (data.message) message = data.message;
    } catch {
      // тело не JSON
    }
    const error: ApiError = { message, status: response.status };
    throw error;
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

export const api = {
  get: <T>(path: string, options?: RequestOptions) =>
    request<T>(path, { ...options, method: "GET" }),
  post: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    request<T>(path, {
      ...options,
      method: "POST",
      body: body ? JSON.stringify(body) : undefined,
    }),
  put: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    request<T>(path, {
      ...options,
      method: "PUT",
      body: body ? JSON.stringify(body) : undefined,
    }),
  patch: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    request<T>(path, {
      ...options,
      method: "PATCH",
      body: body ? JSON.stringify(body) : undefined,
    }),
  delete: <T>(path: string, options?: RequestOptions) =>
    request<T>(path, { ...options, method: "DELETE" }),
};