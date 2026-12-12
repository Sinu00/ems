// A row of headline numbers in one bordered panel, split by thin dividers.
import { Skeleton } from '@/components/ui/skeleton';

export interface Stat {
  label: string;
  value: string | number;
  hint?: string;
}

export function StatStrip({ stats, loading = false }: { stats: Stat[]; loading?: boolean }) {
  return (
    <dl
      className="grid grid-cols-1 gap-px overflow-hidden rounded-lg border bg-border sm:grid-cols-(--cols)"
      style={{ '--cols': `repeat(${stats.length}, minmax(0, 1fr))` } as React.CSSProperties}
    >
      {stats.map((stat) => (
        <div key={stat.label} className="bg-card px-4 py-3.5">
          <dt className="text-xs text-muted-foreground">{stat.label}</dt>
          <dd className="mt-1 text-2xl font-semibold tracking-tight tabular-nums">
            {loading ? <Skeleton className="h-8 w-16" /> : stat.value}
          </dd>
          {stat.hint && <dd className="mt-0.5 text-xs text-muted-foreground">{stat.hint}</dd>}
        </div>
      ))}
    </dl>
  );
}
