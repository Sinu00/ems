// Who is logged in. Comparable to the authentication state behind HttpContext.User,
// but on the client: it holds the current user and exposes login() and logout().
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { api, refreshAccessToken, setAccessToken, setSessionExpiredHandler } from '@/lib/api';
import type { Role, User } from '@/lib/types';

type AuthStatus = 'loading' | 'authenticated' | 'anonymous';

interface AuthContextValue {
  user: User | null;
  status: AuthStatus;
  login: (email: string, password: string) => Promise<User>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

// Where each role lands after logging in.
export const HOME_BY_ROLE: Record<Role, string> = {
  ADMIN: '/admin',
  TEACHER: '/teacher',
  STUDENT: '/student',
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [user, setUser] = useState<User | null>(null);
  const [status, setStatus] = useState<AuthStatus>('loading');

  const clearSession = useCallback(() => {
    setAccessToken(null);
    setUser(null);
    setStatus('anonymous');
    queryClient.clear(); // never show one user's cached data to the next
  }, [queryClient]);

  // On first load, try to restore the session from the refresh cookie.
  useEffect(() => {
    setSessionExpiredHandler(clearSession);

    refreshAccessToken()
      .then(() => api.get<{ data: User }>('/auth/me'))
      .then((res) => {
        setUser(res.data.data);
        setStatus('authenticated');
      })
      .catch(() => setStatus('anonymous'));
  }, [clearSession]);

  async function login(email: string, password: string) {
    const res = await api.post<{ data: { accessToken: string; user: User } }>('/auth/login', { email, password });
    setAccessToken(res.data.data.accessToken);
    setUser(res.data.data.user);
    setStatus('authenticated');
    return res.data.data.user;
  }

  async function logout() {
    try {
      await api.post('/auth/logout');
    } finally {
      clearSession();
    }
  }

  return <AuthContext.Provider value={{ user, status, login, logout }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside <AuthProvider>');
  return context;
}
