import { cn } from '@/lib/utils';

// Horizontal bar for percentages (attendance, grades): a hatched track with a solid fill.
// Colour is status (75+ on track, 60+ needs attention, below that at risk). The number is
// always printed next to it by the caller, so colour is never the only signal.
export function ProgressBar({ value, className }: { value: number | null; className?: string }) {
  const width = Math.max(0, Math.min(100, value ?? 0));
  const color = value === null ? 'bg-transparent' : value >= 75 ? 'bg-success' : value >= 60 ? 'bg-warning' : 'bg-destructive';
  return (
    <div
      className={cn('hatch h-2 w-full overflow-hidden rounded-full bg-muted/60', className)}
      role="progressbar"
      aria-valuenow={value ?? 0}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div className={cn('h-full rounded-full transition-[width] duration-500', color)} style={{ width: `${width}%` }} />
    </div>
  );
}
