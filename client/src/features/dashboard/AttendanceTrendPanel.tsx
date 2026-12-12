// Attendance rate over time: a headline figure with its change, range tabs, and a line over a
// hatched area. Hovering a day shows a highlight band and a tooltip with that day's breakdown.
import { useId, useMemo, useState } from 'react';
import { Area, CartesianGrid, ComposedChart, Line, XAxis, YAxis } from 'recharts';
import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import { Panel, PanelHeader, Figure } from '@/components/Panel';
import { EmptyState } from '@/components/EmptyState';
import { Skeleton } from '@/components/ui/skeleton';
import { ChartContainer, ChartTooltip, type ChartConfig } from '@/components/ui/chart';
import { cn } from '@/lib/utils';
import type { DashboardStats } from '@/lib/types';

type Day = DashboardStats['attendanceTrend'][number];
interface Point extends Day {
  rate: number;
  label: string;
  change: number | null; // points vs the previous school day
}

const RANGES = [
  { key: '7', label: '7D', days: 7 },
  { key: '14', label: '14D', days: 14 },
  { key: '30', label: '30D', days: 30 },
] as const;

const chartConfig: ChartConfig = { rate: { label: 'Attended', color: 'var(--brand)' } };

function shortDate(value: string) {
  return new Date(`${value}T00:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}

function signed(value: number) {
  return `${value > 0 ? '+' : value < 0 ? '−' : '±'}${Math.abs(value).toFixed(1)}`;
}

export function AttendanceTrendPanel({ trend, loading }: { trend: Day[] | undefined; loading: boolean }) {
  const [range, setRange] = useState<(typeof RANGES)[number]['key']>('30');
  const patternId = `trend-hatch-${useId().replace(/:/g, '')}`;

  const points = useMemo<Point[]>(() => {
    const days = (trend ?? []).filter((day): day is Day & { rate: number } => day.rate !== null);
    const last = days.at(-1);
    if (!last) return [];
    const span = RANGES.find((r) => r.key === range)!.days;
    const cutoff = new Date(`${last.date}T00:00:00`);
    cutoff.setDate(cutoff.getDate() - (span - 1));
    return days
      .map((day, index) => ({
        ...day,
        label: shortDate(day.date),
        change: index > 0 ? day.rate - days[index - 1].rate : null,
      }))
      .filter((day) => new Date(`${day.date}T00:00:00`) >= cutoff);
  }, [trend, range]);

  const first = points[0];
  const latest = points.at(-1);
  const change = first && latest && points.length > 1 ? latest.rate - first.rate : null;
  const floor = points.length ? Math.max(0, Math.floor((Math.min(...points.map((p) => p.rate)) - 5) / 10) * 10) : 0;

  return (
    <Panel className="gap-5" aria-labelledby="trend-title">
      <PanelHeader
        id="trend-title"
        title="Attendance rate"
        actions={
          <div role="tablist" aria-label="Range" className="flex items-center gap-1">
            {RANGES.map((option) => (
              <button
                key={option.key}
                role="tab"
                type="button"
                aria-selected={range === option.key}
                onClick={() => setRange(option.key)}
                className={cn(
                  'relative rounded-full px-2.5 py-1.5 text-sm tabular-nums text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50',
                  range === option.key &&
                    'text-foreground after:absolute after:inset-x-2.5 after:-bottom-1 after:h-0.5 after:rounded-full after:bg-foreground',
                )}
              >
                {option.label}
              </button>
            ))}
          </div>
        }
      />

      {loading ? (
        <>
          <Skeleton className="h-12 w-56" />
          <Skeleton className="h-72 w-full" />
        </>
      ) : !latest ? (
        <EmptyState title="No attendance recorded in the last 30 days" />
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-3">
            <Figure value={latest.rate.toFixed(1)} unit="%" size="xl" />
            {change !== null && (
              <span className="inline-flex items-center gap-1 rounded-full bg-primary px-3 py-1.5 text-sm text-primary-foreground tabular-nums">
                {change >= 0 ? <ArrowUpRight className="size-4" aria-hidden /> : <ArrowDownRight className="size-4" aria-hidden />}
                {Math.abs(change).toFixed(1)} pts
                <span className="sr-only">{change >= 0 ? 'up' : 'down'} since {first.label}</span>
              </span>
            )}
            <span className="basis-full text-sm text-muted-foreground">
              Present or late on {latest.label}, the latest school day
            </span>
          </div>

          <ChartContainer config={chartConfig} className="aspect-auto h-72 w-full" aria-label="Attendance rate chart">
            <ComposedChart data={points} margin={{ left: 0, right: 4, top: 12, bottom: 0 }}>
              <defs>
                <pattern id={patternId} width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                  <line x1="0" y1="0" x2="0" y2="7" stroke="var(--hatch)" strokeWidth="3" />
                </pattern>
              </defs>
              <CartesianGrid horizontal={false} />
              <XAxis dataKey="label" tickLine={false} axisLine={{ stroke: 'var(--border)' }} tickMargin={12} minTickGap={36} />
              <YAxis
                domain={[floor, 100]}
                ticks={[floor, Math.round((floor + 100) / 2), 100]}
                tickFormatter={(value: number) => `${value}%`}
                tickLine={false}
                axisLine={false}
                width={44}
              />
              <ChartTooltip
                cursor={{ stroke: 'var(--foreground)', strokeOpacity: 0.1, strokeWidth: 22 }}
                content={<TrendTooltip />}
              />
              <Area dataKey="rate" type="linear" baseValue={floor} fill={`url(#${patternId})`} stroke="none" isAnimationActive={false} />
              <Line
                dataKey="rate"
                type="linear"
                stroke="var(--color-rate)"
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 6, fill: '#fff', stroke: 'var(--card)', strokeWidth: 3 }}
              />
            </ComposedChart>
          </ChartContainer>
        </>
      )}
    </Panel>
  );
}

function TrendTooltip({ active, payload }: { active?: boolean; payload?: { payload: Point }[] }) {
  const point = payload?.[0]?.payload;
  if (!active || !point) return null;
  return (
    <div className="grid min-w-56 gap-2.5 rounded-2xl bg-popover/95 px-4 py-3 text-sm text-popover-foreground shadow-xl ring-1 ring-border backdrop-blur">
      <div className="flex items-center justify-between gap-6">
        <span className="text-muted-foreground">{point.label}</span>
        <span className="font-medium tabular-nums">{point.rate.toFixed(1)}%</span>
      </div>
      {point.change !== null && (
        <div className="rounded-full bg-muted px-3 py-1 text-center text-xs tabular-nums">
          {signed(point.change)} pts vs previous school day
        </div>
      )}
      <div className="flex items-center justify-between gap-6 text-xs text-muted-foreground tabular-nums">
        <span>Present {point.present}</span>
        <span>Late {point.late}</span>
        <span>Absent {point.absent}</span>
      </div>
    </div>
  );
}
