import axios from "axios";

/**
 * Single HTTP client for the platform.
 *
 * Today every request is served by the in-memory mock adapter
 * (`src/mocks/api.ts`). When the FastAPI backend is available, point
 * `VITE_API_BASE_URL` at it and flip `USE_MOCK_API` to false — no call site
 * changes required.
 */
export const USE_MOCK_API = true;

export const apiClient = axios.create({
  baseURL: import.meta.env["VITE_API_BASE_URL"] ?? "/api",
  timeout: 20000,
  headers: { "Content-Type": "application/json" },
});

export const TOKEN_STORAGE_KEY = "hk.access_token";

export function getStoredToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function setStoredToken(token: string | null) {
  if (typeof window === "undefined") return;
  if (token) window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
  else window.localStorage.removeItem(TOKEN_STORAGE_KEY);
}

apiClient.interceptors.request.use((config) => {
  const token = getStoredToken();
  if (token) config.headers.set("Authorization", `Bearer ${token}`);
  return config;
});

export class ApiError extends Error {
  status: number;
  constructor(message: string, status = 500) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status ?? 0;
    const message =
      error?.response?.data?.detail ??
      error?.response?.data?.message ??
      error?.message ??
      "Unexpected network error";
    return Promise.reject(new ApiError(message, status));
  },
);