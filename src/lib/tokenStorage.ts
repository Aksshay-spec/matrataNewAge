// src/lib/tokenStorage.ts
//
// Plain localStorage wrapper for the auth tokens and the signed-in user.
// Deliberately has no dependency on axios or React, so both lib/api.ts and
// Data/auth.ts can import it without creating a circular import.
import type { AuthUser } from "@/types/auth";

const KEYS = {
  ACCESS_TOKEN: "matrata-access-token",
  REFRESH_TOKEN: "matrata-refresh-token",
  USER: "matrata-user",
} as const;

export const tokenStorage = {
  getAccessToken: (): string | null => localStorage.getItem(KEYS.ACCESS_TOKEN),
  setAccessToken: (token: string): void =>
    localStorage.setItem(KEYS.ACCESS_TOKEN, token),

  getRefreshToken: (): string | null =>
    localStorage.getItem(KEYS.REFRESH_TOKEN),
  setRefreshToken: (token: string): void =>
    localStorage.setItem(KEYS.REFRESH_TOKEN, token),

  getStoredUser(): AuthUser | null {
    try {
      const raw = localStorage.getItem(KEYS.USER);
      return raw ? (JSON.parse(raw) as AuthUser) : null;
    } catch {
      return null;
    }
  },
  setStoredUser: (user: AuthUser): void =>
    localStorage.setItem(KEYS.USER, JSON.stringify(user)),

  clearAll(): void {
    localStorage.removeItem(KEYS.ACCESS_TOKEN);
    localStorage.removeItem(KEYS.REFRESH_TOKEN);
    localStorage.removeItem(KEYS.USER);
  },
};
