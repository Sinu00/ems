// One place for the "how is this percentage doing?" thresholds used by gauges and bars.
// Colour always travels with the word, never on its own.
export type Standing = 'good' | 'watch' | 'risk' | 'none';

export function standingOf(value: number | null | undefined): Standing {
  if (value === null || value === undefined) return 'none';
  return value >= 75 ? 'good' : value >= 60 ? 'watch' : 'risk';
}

export const STANDING: Record<Standing, { label: string; color: string; fill: string; text: string }> = {
  good: { label: 'On track', color: 'var(--success)', fill: 'bg-success', text: 'text-success-foreground' },
  watch: { label: 'Needs attention', color: 'var(--warning)', fill: 'bg-warning', text: 'text-warning-foreground' },
  risk: { label: 'At risk', color: 'var(--destructive)', fill: 'bg-destructive', text: 'text-destructive-foreground' },
  none: { label: 'No data yet', color: 'var(--muted-foreground)', fill: 'bg-muted', text: 'text-foreground' },
};
