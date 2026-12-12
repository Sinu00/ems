// The large soft card used on the home pages, plus its header row and the round icon link.
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { ArrowUpRight, type LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

export function Panel({
  raised = false,
  className,
  children,
  ...props
}: React.ComponentProps<'section'> & { raised?: boolean }) {
  return (
    <section
      className={cn(
        'relative flex flex-col overflow-hidden rounded-3xl border p-6 shadow-card',
        raised ? 'bg-card-raised' : 'bg-card',
        className,
      )}
      {...props}
    >
      {children}
    </section>
  );
}

export function PanelHeader({
  title,
  icon: Icon,
  actions,
  id,
  className,
}: {
  title: ReactNode;
  icon?: LucideIcon;
  actions?: ReactNode;
  id?: string;
  className?: string;
}) {
  return (
    <div className={cn('flex min-h-11 items-center justify-between gap-3', className)}>
      <h2 id={id} className="flex items-center gap-2 text-[15px] text-foreground/80">
        {Icon && <Icon className="size-4 text-foreground" aria-hidden />}
        {title}
      </h2>
      {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
    </div>
  );
}

// Round raised button with a ↗ arrow that opens a related page.
export function RoundLink({ to, label, icon: Icon = ArrowUpRight }: { to: string; label: string; icon?: LucideIcon }) {
  return (
    <Link
      to={to}
      aria-label={label}
      title={label}
      className="flex size-11 shrink-0 items-center justify-center rounded-full border bg-card-raised text-foreground shadow-knob transition-transform outline-none hover:-translate-y-0.5 focus-visible:ring-[3px] focus-visible:ring-ring/50"
    >
      <Icon className="size-[18px]" />
    </Link>
  );
}

// Headline number with a quieter unit after it, e.g. "72 /100" or "94.1 %".
export function Figure({
  value,
  unit,
  size = 'lg',
  className,
}: {
  value: ReactNode;
  unit?: ReactNode;
  size?: 'md' | 'lg' | 'xl';
  className?: string;
}) {
  const sizes = { md: 'text-3xl', lg: 'text-5xl', xl: 'text-6xl' };
  return (
    <span className={cn('figure inline-flex items-baseline gap-1.5', sizes[size], className)}>
      {value}
      {unit && <span className="text-[0.5em] tracking-tight text-muted-foreground">{unit}</span>}
    </span>
  );
}
