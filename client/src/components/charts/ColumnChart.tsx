// Tall rounded columns on a hatched track. The fill rises from the bottom and carries its value
// in the top-left corner; the category label sits under the column. Each column shows a small
// tooltip on hover or keyboard focus.
import { cn } from '@/lib/utils';

export interface Column {
  key: string;
  label: string; // under the column
  value: number; // drives the height, out of `max`
  display: string; // printed inside the fill, e.g. "32" or "85%"
  tooltip?: string;
  /** Tailwind classes for the fill and the text printed on it. Defaults to ink. */
  tone?: { fill: string; text: string };
}

const INK = { fill: 'bg-primary', text: 'text-primary-foreground' };

export function ColumnChart({
  columns,
  max,
  label,
  className,
}: {
  columns: Column[];
  max: number;
  label: string;
  className?: string;
}) {
  return (
    <div
      role="list"
      aria-label={label}
      className={cn('grid h-64 grid-flow-col auto-cols-fr items-stretch gap-2.5 sm:gap-3', className)}
    >
      {columns.map((column) => {
        const share = max > 0 ? Math.max(0, Math.min(1, column.value / max)) : 0;
        const tone = column.tone ?? INK;
        // A fill too short to hold its label prints the label above it instead.
        const roomy = share >= 0.2;
        return (
          <div
            key={column.key}
            role="listitem"
            tabIndex={0}
            aria-label={`${column.label}: ${column.display}`}
            className="group relative flex min-w-0 flex-col gap-3 outline-none"
          >
            <div className="hatch relative flex-1 overflow-hidden rounded-2xl bg-muted/50 ring-ring/50 group-focus-visible:ring-[3px]">
              <div
                className={cn(
                  'absolute inset-x-0 bottom-0 rounded-2xl transition-[height] duration-700 ease-out',
                  tone.fill,
                  share === 0 && 'hidden',
                )}
                style={{ height: `max(${share * 100}%, 10px)` }}
              >
                {roomy && (
                  <span className={cn('figure absolute top-3 left-3 text-lg sm:text-xl', tone.text)}>{column.display}</span>
                )}
              </div>
              {!roomy && (
                <span
                  className="figure absolute left-3 text-lg text-foreground sm:text-xl"
                  style={{ bottom: `calc(max(${share * 100}%, 10px) + 10px)` }}
                >
                  {column.display}
                </span>
              )}
            </div>
            <span className="truncate text-center text-sm text-foreground/80">{column.label}</span>

            {column.tooltip && (
              <span
                role="tooltip"
                className="pointer-events-none absolute -top-2 left-1/2 z-10 w-max max-w-48 -translate-x-1/2 -translate-y-full rounded-xl bg-popover px-3 py-2 text-xs text-popover-foreground opacity-0 shadow-lg ring-1 ring-border transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
              >
                {column.tooltip}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}
