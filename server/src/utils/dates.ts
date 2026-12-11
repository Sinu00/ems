// Attendance uses calendar dates (no time). We store them as midnight UTC.

// "2026-12-01" -> Date at 2026-12-01T00:00:00Z
export function parseDateOnly(value: string): Date {
  return new Date(`${value}T00:00:00.000Z`);
}

// Date -> "2026-12-01"
export function formatDateOnly(date: Date): string {
  return date.toISOString().slice(0, 10);
}

// Today at midnight UTC.
export function todayUtc(): Date {
  return parseDateOnly(formatDateOnly(new Date()));
}

export function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setUTCDate(result.getUTCDate() + days);
  return result;
}
