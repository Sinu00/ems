// Label / value pairs for detail views ("Roll number: EMS-001").
import type { ReactNode } from 'react';

export function DetailList({ items }: { items: { label: string; value: ReactNode }[] }) {
  return (
    <dl className="grid grid-cols-[8rem_1fr] gap-x-4 gap-y-2 text-sm">
      {items.map((item) => (
        <div key={item.label} className="contents">
          <dt className="text-muted-foreground">{item.label}</dt>
          <dd className="min-w-0 truncate">{item.value ?? '—'}</dd>
        </div>
      ))}
    </dl>
  );
}
