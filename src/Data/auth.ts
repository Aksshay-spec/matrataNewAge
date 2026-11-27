// src/Data/auth.ts
//
// Everything the frontend needs from the server for authentication.
// Components never call axios directly — they call these functions.
// (Same pattern for the next modules: Data/product.ts, Data/center.ts, …)
import { api } from "@/lib/api";
import { tokenStorage } from "@/lib/tokenStorage";
import type { AuthUser, LoginResponse } from "@/types/auth";

/** POST /auth/login — signs in and stores the session. */
export async function login(
  email: string,
  password: string,
): Promise<LoginResponse> {
  const response = await api.post("/auth/login", { email, password });
  const data: LoginResponse = response.data.data;

  tokenStorage.setAccessToken(data.accessToken);
  tokenStorage.setRefreshToken(data.refreshToken);
  tokenStorage.setStoredUser(data.user);

  return data;
}

/** POST /auth/logout — best effort; the local session is always cleared. */
export async function logout(): Promise<void> {
  const refreshToken = tokenStorage.getRefreshToken();

  if (refreshToken) {
    try {
      await api.post("/auth/logout", { refreshToken });
    } catch {
      // Ignore: we still want to clear local state if the server call fails.
    }
  }

  tokenStorage.clearAll();
}

/** GET /auth/me — the current user from the server, or null if unavailable. */
export async function fetchCurrentUser(): Promise<AuthUser | null> {
  try {
    const response = await api.get("/auth/me");
    const user: AuthUser = response.data.data;
    tokenStorage.setStoredUser(user);
    return user;
  } catch {
    return null;
  }
}

/** The user saved by the last login (no network call). */
export function getStoredUser(): AuthUser | null {
  return tokenStorage.getStoredUser();
}
