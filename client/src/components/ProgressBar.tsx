import { cn } from '@/lib/utils';

// Thin horizontal bar for percentages (attendance, grades).
export function ProgressBar({ value, className }: { value: number | null; className?: string }) {
  const width = Math.max(0, Math.min(100, value ?? 0));
  const color = value === null ? 'bg-muted' : value >= 75 ? 'bg-brand' : value >= 60 ? 'bg-warning' : 'bg-destructive';
  return (
    <div
      className={cn('h-1.5 w-full overflow-hidden rounded-full bg-muted', className)}
      role="progressbar"
      aria-valuenow={value ?? 0}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div className={cn('h-full rounded-full transition-[width]', color)} style={{ width: `${width}%` }} />
    </div>
  );
}
