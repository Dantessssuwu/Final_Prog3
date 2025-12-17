import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import api from '../api';

type AuthState = {
  token: string | null;
  email: string | null;
  role: string | null;
  isAuthenticated: boolean;
  loading: boolean;
};

type AuthContextType = AuthState & {
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string) => Promise<void>;
  logout: () => void;
  refreshMe: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const AUTH_KEY = 'auth';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthState>({
    token: null,
    email: null,
    role: null,
    isAuthenticated: false,
    loading: true,
  });

  useEffect(() => {
    const stored = localStorage.getItem(AUTH_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      setState({ ...parsed, isAuthenticated: true, loading: false });
    } else {
      setState((s) => ({ ...s, loading: false }));
    }
  }, []);

  const persist = (token: string, email: string, role: string) => {
    const payload = { token, email, role, isAuthenticated: true, loading: false };
    localStorage.setItem(AUTH_KEY, JSON.stringify(payload));
    localStorage.setItem('token', token);
    setState(payload);
  };

  const login = async (email: string, password: string) => {
    const { data } = await api.post('/auth/login', { email, password });
    persist(data.access_token, data.email, data.role);
  };

  const register = async (email: string, password: string) => {
    const { data } = await api.post('/auth/register', { email, password });
    persist(data.access_token, data.email, data.role);
  };

  const refreshMe = async () => {
    if (!state.token) return;
    try {
      const { data } = await api.get('/auth/me');
      persist(state.token, data.email, data.role);
    } catch {
      logout();
    }
  };

  const logout = () => {
    localStorage.removeItem(AUTH_KEY);
    localStorage.removeItem('token');
    setState({ token: null, email: null, role: null, isAuthenticated: false, loading: false });
  };

  const value = useMemo(
    () => ({
      ...state,
      login,
      register,
      logout,
      refreshMe,
    }),
    [state],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
