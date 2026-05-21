/**
 * Axios client with JWT interceptors.
 * - Attaches access token to every request
 * - On 401, tries refresh once then logs out (avoids infinite retry loops)
 */
import axios, { AxiosError, InternalAxiosRequestConfig } from "axios";
import type { AuthTokens } from "../types";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

export const api = axios.create({
  baseURL: `${API_URL}/api`,
  headers: { "Content-Type": "application/json" },
});

const TOKEN_KEY = "ecomm_tokens";

export function getStoredTokens(): AuthTokens | null {
  const raw = localStorage.getItem(TOKEN_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as AuthTokens;
  } catch {
    return null;
  }
}

export function setStoredTokens(tokens: AuthTokens | null): void {
  if (tokens) {
    localStorage.setItem(TOKEN_KEY, JSON.stringify(tokens));
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const tokens = getStoredTokens();
  if (tokens?.access && config.headers) {
    config.headers.Authorization = `Bearer ${tokens.access}`;
  }
  return config;
});

let refreshPromise: Promise<string | null> | null = null;

async function refreshAccessToken(): Promise<string | null> {
  const tokens = getStoredTokens();
  if (!tokens?.refresh) return null;

  try {
    const { data } = await axios.post<{ access: string }>(
      `${API_URL}/api/auth/refresh/`,
      { refresh: tokens.refresh }
    );
    setStoredTokens({ ...tokens, access: data.access });
    return data.access;
  } catch {
    setStoredTokens(null);
    return null;
  }
}

api.interceptors.response.use(
  (res) => res,
  async (error: AxiosError) => {
    const original = error.config as InternalAxiosRequestConfig & { _retry?: boolean };
    if (error.response?.status !== 401 || original._retry) {
      return Promise.reject(error);
    }
    original._retry = true;

    if (!refreshPromise) {
      refreshPromise = refreshAccessToken().finally(() => {
        refreshPromise = null;
      });
    }
    const access = await refreshPromise;
    if (!access) return Promise.reject(error);

    if (original.headers) {
      original.headers.Authorization = `Bearer ${access}`;
    }
    return api(original);
  }
);
