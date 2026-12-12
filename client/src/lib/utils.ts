// Small helpers shared across the app.
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { isAxiosError } from 'axios';

// Joins Tailwind class names and resolves conflicts ("px-2" + "px-4" -> "px-4"). Used by every shadcn component.
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Turns any error (usually from Axios) into a message for a toast.
export function getErrorMessage(error: unknown): string {
  if (isAxiosError(error)) {
    const apiError = error.response?.data?.error;
    if (apiError?.message) {
      // Validation errors: show the first field message, it is more useful than "Invalid request".
      const details = apiError.details as Record<string, string> | undefined;
      const first = details && typeof details === 'object' ? Object.values(details)[0] : undefined;
      return typeof first === 'string' ? first : apiError.message;
    }
    if (!error.response) return 'Cannot reach the server. Is the API running?';
  }
  return error instanceof Error ? error.message : 'Something went wrong';
}

// "2026-12-01" or ISO string -> "1 Dec 2026"
export function formatDate(value: string | null | undefined): string {
  if (!value) return '—';
  const date = new Date(value.length === 10 ? `${value}T00:00:00` : value);
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function formatPercent(value: number | null | undefined): string {
  return value === null || value === undefined ? '—' : `${value.toFixed(1)}%`;
}

// Today as "YYYY-MM-DD" in the user's local time zone.
export function todayIso(): string {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60_000;
  return new Date(now.getTime() - offset).toISOString().slice(0, 10);
}

export function initials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]!.toUpperCase())
    .join('');
}
