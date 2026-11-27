// src/contexts/AuthContext.tsx
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { useNavigate } from "react-router-dom";
import * as authData from "@/Data/auth";
import { setSessionExpiredHandler } from "@/lib/api";
import type { AuthUser } from "@/types/auth";

type AuthContextValue = {
  user: AuthUser | null;
  login: (email: string, password: string) => Promise<AuthUser>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  // localStorage is synchronous, so the saved user is available on the very
  // first render — no "loading" state needed.
  const [user, setUser] = useState<AuthUser | null>(authData.getStoredUser);
  const navigate = useNavigate();

  // Called by lib/api.ts when a token refresh fails (session truly expired).
  useEffect(() => {
    setSessionExpiredHandler(() => {
      setUser(null);
      navigate("/login", { replace: true });
    });
  }, [navigate]);

  // Re-validate the saved session in the background. If the access token is
  // stale, lib/api.ts refreshes it automatically.
  useEffect(() => {
    if (!authData.getStoredUser()) return;
    authData.fetchCurrentUser().then((fresh) => {
      if (fresh) setUser(fresh);
    });
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const { user } = await authData.login(email, password);
    setUser(user);
    return user;
  }, []);

  const logout = useCallback(async () => {
    await authData.logout();
    setUser(null);
    navigate("/login", { replace: true });
  }, [navigate]);

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
