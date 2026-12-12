// Wide arc gauge for a 0-100 value. It rises from the bottom-left corner of its card, fills up to
// the value in the standing colour, and leaves the rest of the scale hatched. Purely visual:
// the number itself is printed by the card, so the SVG is hidden from screen readers.
import { useId } from 'react';
import { STANDING, standingOf } from '@/lib/status';
import { cn } from '@/lib/utils';

const CX = 200;
const CY = 300;
const R = 230;
const START = 220; // degrees, SVG orientation (clockwise from +x, y pointing down)
const END = 320;
const STROKE = 38;

function point(angle: number) {
  const rad = (angle * Math.PI) / 180;
  return { x: CX + R * Math.cos(rad), y: CY + R * Math.sin(rad) };
}

function arc(from: number, to: number) {
  const a = point(from);
  const b = point(to);
  return `M ${a.x.toFixed(2)} ${a.y.toFixed(2)} A ${R} ${R} 0 ${to - from > 180 ? 1 : 0} 1 ${b.x.toFixed(2)} ${b.y.toFixed(2)}`;
}

export function Gauge({ value, className }: { value: number | null; className?: string }) {
  const id = useId().replace(/:/g, '');
  const clamped = Math.max(0, Math.min(100, value ?? 0));
  const angle = START + ((END - START) * clamped) / 100;
  const knob = point(angle);
  const start = point(START);
  const color = STANDING[standingOf(value)].color;

  return (
    <svg viewBox="0 0 400 230" className={cn('block w-full', className)} aria-hidden focusable="false">
      <defs>
        <pattern id={`hatch-${id}`} width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="7" stroke="var(--hatch)" strokeWidth="3" />
        </pattern>
      </defs>

      {/* Solid lead-in that runs off the left edge, then the hatched scale running off the right. */}
      <path d={arc(196, START)} fill="none" stroke="var(--muted)" strokeWidth={STROKE} />
      <path d={arc(START, 344)} fill="none" stroke={`url(#hatch-${id})`} strokeWidth={STROKE} />

      {value !== null && (
        <path
          d={arc(START, Math.max(angle, START + 0.01))}
          fill="none"
          stroke={color}
          strokeWidth={STROKE}
          strokeLinecap="round"
          className="transition-[d] duration-700"
        />
      )}

      {/* Start marker: a dark hole on a raised disc. */}
      <circle cx={start.x} cy={start.y} r={21} fill="var(--card-raised)" />
      <circle cx={start.x} cy={start.y} r={9} fill="var(--background)" />

      {value !== null && (
        <>
          <line x1={knob.x} y1={knob.y} x2={knob.x} y2={knob.y + 78} stroke="var(--foreground)" strokeOpacity={0.25} strokeWidth={2} />
          <circle cx={knob.x} cy={knob.y} r={22} fill={color} />
          <circle cx={knob.x} cy={knob.y} r={12} fill="#fff" />
        </>
      )}
    </svg>
  );
}
