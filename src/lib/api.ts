// src/lib/api.ts
//
// The one axios instance every Data/*.ts file uses. It:
//   1. attaches the access token to every request,
//   2. on a 401, refreshes the access token once and retries the request,
//   3. if the refresh fails, clears the session and tells the app (AuthContext).
import axios, {
  isAxiosError,
  type AxiosError,
  type InternalAxiosRequestConfig,
} from "axios";
import { tokenStorage } from "./tokenStorage";

const baseURL = `${import.meta.env.VITE_API_BASE_URL}/api`;

export const api = axios.create({
  baseURL,
  headers: { "Content-Type": "application/json" },
});

// A bare client with NO interceptors, used only for the refresh call —
// refreshing through `api` would re-trigger the 401 interceptor below.
const refreshClient = axios.create({ baseURL });

// Read the token from storage at send time (not once from a React effect),
// so there is no mount-order race with pages that fetch data on load.
api.interceptors.request.use((config) => {
  const token = tokenStorage.getAccessToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// ── Token refresh on 401 ────────────────────────────────────────────────────
type RetriableRequest = InternalAxiosRequestConfig & { _retry?: boolean };

let refreshPromise: Promise<string | null> | null = null;

async function refreshAccessToken(): Promise<string | null> {
  const refreshToken = tokenStorage.getRefreshToken();
  if (!refreshToken) return null;

  try {
    const response = await refreshClient.post("/auth/refresh", {
      refreshToken,
    });
    const newAccessToken: string = response.data.data.accessToken;
    tokenStorage.setAccessToken(newAccessToken);
    return newAccessToken;
  } catch {
    return null;
  }
}

// Registered by AuthContext. A settable callback (not a React import) keeps
// this file free of any dependency on React or contexts.
let onSessionExpired: (() => void) | null = null;

export function setSessionExpiredHandler(handler: () => void) {
  onSessionExpired = handler;
}

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as RetriableRequest | undefined;
    const url = originalRequest?.url ?? "";
    const isAuthEndpoint =
      url.includes("/auth/refresh") || url.includes("/auth/login");

    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !isAuthEndpoint
    ) {
      originalRequest._retry = true;

      // De-dupe: several requests may 401 at once, but refresh only once.
      refreshPromise ??= refreshAccessToken().finally(() => {
        refreshPromise = null;
      });

      const newToken = await refreshPromise;
      if (newToken) {
        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return api(originalRequest);
      }

      // Refresh failed — the session is truly over.
      tokenStorage.clearAll();
      onSessionExpired?.();
    }

    return Promise.reject(error);
  },
);

/** Best human-readable message from a failed API call (for toasts). */
export function getErrorMessage(error: unknown, fallback = "Something went wrong"): string {
  if (isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message ?? error.message ?? fallback;
  }
  return error instanceof Error ? error.message : fallback;
}
