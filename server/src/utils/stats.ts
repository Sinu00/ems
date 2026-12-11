// Small number helpers used by reports (attendance %, grade averages).

// Rounds to 1 decimal place: 87.4567 -> 87.5
export function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

// part / whole as a percentage, or null when there is nothing to measure.
export function percentage(part: number, whole: number): number | null {
  if (whole === 0) return null;
  return round1((part / whole) * 100);
}

// Average of a list of numbers, or null for an empty list.
export function average(values: number[]): number | null {
  if (values.length === 0) return null;
  return round1(values.reduce((sum, v) => sum + v, 0) / values.length);
}
