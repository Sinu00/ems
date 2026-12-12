// A row of headline numbers in one long rounded panel, split by short dividers.
// Each stat can carry a round icon disc, like a ticker row.
import type { LucideIcon } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

export interface Stat {
  label: string;
  value: string | number;
  hint?: string;
  icon?: LucideIcon;
}

export function StatStrip({ stats, loading = false }: { stats: Stat[]; loading?: boolean }) {
  return (
    <dl
      className="grid grid-cols-1 overflow-hidden rounded-3xl border bg-card px-2 py-2 shadow-card sm:grid-cols-2 lg:grid-cols-(--cols)"
      style={{ '--cols': `repeat(${stats.length}, minmax(0, 1fr))` } as React.CSSProperties}
    >
      {stats.map((stat, index) => (
        <div key={stat.label} className="relative flex items-center gap-4 px-4 py-4">
          {index > 0 && (
            <span aria-hidden className="absolute top-1/2 left-0 hidden h-10 w-px -translate-y-1/2 bg-border lg:block" />
          )}
          {stat.icon && (
            <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-knob">
              <stat.icon className="size-5" aria-hidden />
            </div>
          )}
          <div className="min-w-0">
            <dt className="text-sm text-muted-foreground">{stat.label}</dt>
            <dd className="figure mt-1.5 text-[28px]">{loading ? <Skeleton className="h-7 w-16" /> : stat.value}</dd>
            {stat.hint && <dd className="mt-1 truncate text-xs text-muted-foreground">{stat.hint}</dd>}
          </div>
        </div>
      ))}
    </dl>
  );
}
