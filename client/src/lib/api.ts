// The one Axios instance the app uses to talk to the API.
//
// - The access token lives in memory only (not localStorage), so injected scripts can't read it from storage.
// - The refresh token is an httpOnly cookie the browser sends automatically to /api/auth.
// - When a request fails with 401, we call /auth/refresh once, then retry the original request.
//   Several requests failing at the same time share a single refresh call.
import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:4000/api',
  withCredentials: true, // send the refresh cookie
});

let accessToken: string | null = null;
let refreshPromise: Promise<string> | null = null;
let onSessionExpired: () => void = () => {};

export function setAccessToken(token: string | null) {
  accessToken = token;
}

// AuthContext registers what to do when the session can't be refreshed (log the user out).
export function setSessionExpiredHandler(handler: () => void) {
  onSessionExpired = handler;
}

// Gets a new access token using the refresh cookie. Concurrent callers share one request.
export function refreshAccessToken(): Promise<string> {
  if (!refreshPromise) {
    refreshPromise = axios
      .post<{ data: { accessToken: string } }>(`${api.defaults.baseURL}/auth/refresh`, null, { withCredentials: true })
      .then((res) => {
        setAccessToken(res.data.data.accessToken);
        return res.data.data.accessToken;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

// Before each request: attach the access token.
api.interceptors.request.use((config) => {
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  return config;
});

// After each response: on 401, refresh once and retry.
api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const original = error.config as (InternalAxiosRequestConfig & { _retried?: boolean }) | undefined;
    const isAuthCall = original?.url?.startsWith('/auth/');

    if (error.response?.status !== 401 || !original || original._retried || isAuthCall) {
      throw error;
    }

    original._retried = true;
    try {
      const token = await refreshAccessToken();
      original.headers.Authorization = `Bearer ${token}`;
      return api(original);
    } catch {
      setAccessToken(null);
      onSessionExpired();
      throw error;
    }
  },
);
