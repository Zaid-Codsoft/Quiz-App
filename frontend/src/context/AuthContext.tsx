import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { api, getStoredToken, setStoredToken } from "../api/client";

export interface User {
  id: string;
  email: string;
  name: string;
  streakDays: number;
}

interface DashboardStats {
  completedThisWeek: number;
  weeklyGoal: number;
  weeklyProgressPercent: number;
}

interface AuthState {
  user: User | null;
  dashboard: DashboardStats | null;
  token: string | null;
  loading: boolean;
}

const AuthContext = createContext<
  | (AuthState & {
      refresh: () => Promise<void>;
      login: (email: string, password: string) => Promise<void>;
      register: (email: string, password: string, name: string) => Promise<void>;
      logout: () => void;
    })
  | null
>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [dashboard, setDashboard] = useState<DashboardStats | null>(null);
  const [token, setToken] = useState<string | null>(() => getStoredToken());
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const t = getStoredToken();
    if (!t) {
      setUser(null);
      setDashboard(null);
      setLoading(false);
      return;
    }
    try {
      const res = await api<{ user: User; dashboard: DashboardStats }>("/api/auth/me", {
        token: t,
      });
      setUser(res.user);
      setDashboard(res.dashboard);
      setToken(t);
    } catch {
      setStoredToken(null);
      setUser(null);
      setDashboard(null);
      setToken(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const login = useCallback(async (email: string, password: string) => {
    const res = await api<{ user: User; token: string }>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
      token: null,
    });
    setStoredToken(res.token);
    setToken(res.token);
    const full = await api<{ user: User; dashboard: DashboardStats }>("/api/auth/me", {
      token: res.token,
    });
    setUser(full.user);
    setDashboard(full.dashboard);
  }, []);

  const register = useCallback(async (email: string, password: string, name: string) => {
    const res = await api<{ user: User; token: string }>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({ email, password, name }),
      token: null,
    });
    setStoredToken(res.token);
    setToken(res.token);
    const full = await api<{ user: User; dashboard: DashboardStats }>("/api/auth/me", {
      token: res.token,
    });
    setUser(full.user);
    setDashboard(full.dashboard);
  }, []);

  const logout = useCallback(() => {
    setStoredToken(null);
    setToken(null);
    setUser(null);
    setDashboard(null);
  }, []);

  const value = useMemo(
    () => ({
      user,
      dashboard,
      token,
      loading,
      refresh,
      login,
      register,
      logout,
    }),
    [user, dashboard, token, loading, refresh, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
