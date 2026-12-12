// Small building blocks shared by every scene.
// Everything is positioned in the 1920x1080 frame with plain absolute coordinates,
// and every animation is a function of the current frame (Remotion re-renders per frame).
import React, { type CSSProperties, type ReactNode } from 'react';
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { color, font, PAD_X } from './theme';

export type SceneProps = {
  dur: number; // narration length of the scene, in frames
  kicker: string; // small label above the headline, from the script file
};

const easeOut = Easing.bezier(0.2, 0, 0, 1);

// 0 -> 1 between `start` and `start + length` frames, eased and clamped.
export function progress(frame: number, start: number, length = 14) {
  return interpolate(frame, [start, start + length], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: easeOut,
  });
}

// Frame at a fraction of the narration, so visuals land with the sentence.
export const at = (dur: number, fraction: number) => Math.round(dur * fraction);

type Tone = 'default' | 'accent' | 'danger' | 'muted';
const toneStroke: Record<Tone, string> = {
  default: color.lineStrong,
  accent: color.accent,
  danger: color.danger,
  muted: color.line,
};
const toneFill: Record<Tone, string> = {
  default: color.surface,
  accent: color.accentSoft,
  danger: color.dangerSoft,
  muted: color.bg,
};

// ---------- Text ----------

export const Reveal: React.FC<{
  at: number;
  y?: number;
  x?: number;
  len?: number;
  style?: CSSProperties;
  children: ReactNode;
}> = ({ at: start, y = 18, x = 0, len = 14, style, children }) => {
  const p = progress(useCurrentFrame(), start, len);
  return (
    <div style={{ opacity: p, transform: `translate(${(1 - p) * x}px, ${(1 - p) * y}px)`, ...style }}>
      {children}
    </div>
  );
};

// Malayalam kicker + big English headline at the top of a scene.
export const Header: React.FC<{ kicker: string; title: string }> = ({ kicker, title }) => (
  <div style={{ position: 'absolute', left: PAD_X, top: 92, right: PAD_X }}>
    <Reveal at={0} y={10}>
      <div style={{ fontFamily: font.malayalam, fontSize: 34, fontWeight: 500, color: color.accent, lineHeight: 1.4 }}>
        {kicker}
      </div>
    </Reveal>
    <Reveal at={4} y={14}>
      <div
        style={{
          fontFamily: font.sans,
          fontSize: 68,
          fontWeight: 600,
          color: color.text,
          letterSpacing: '-0.025em',
          lineHeight: 1.1,
          marginTop: 10,
        }}
      >
        {title}
      </div>
    </Reveal>
  </div>
);

export const Abs: React.FC<{ x: number; y: number; w?: number; h?: number; style?: CSSProperties; children?: ReactNode }> = ({
  x,
  y,
  w,
  h,
  style,
  children,
}) => <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, ...style }}>{children}</div>;

export const Label: React.FC<{ children: ReactNode; size?: number; tone?: 'muted' | 'text' | 'accent' | 'danger'; mono?: boolean; weight?: number; style?: CSSProperties }> = ({
  children,
  size = 24,
  tone = 'muted',
  mono = false,
  weight = 450,
  style,
}) => (
  <span
    style={{
      fontFamily: mono ? font.mono : font.sans,
      fontSize: size,
      fontWeight: weight,
      color: tone === 'muted' ? color.muted : tone === 'accent' ? color.accent : tone === 'danger' ? color.danger : color.text,
      ...style,
    }}
  >
    {children}
  </span>
);

// ---------- Boxes and wires ----------

// A box whose border draws itself in, then fills, then shows its label.
export const Box: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  at: number;
  tone?: Tone;
  radius?: number;
  dashed?: boolean;
  style?: CSSProperties;
  children?: ReactNode;
}> = ({ x, y, w, h, at: start, tone = 'default', radius = 14, dashed = false, style, children }) => {
  const frame = useCurrentFrame();
  const draw = progress(frame, start, 18);
  const fill = progress(frame, start + 8, 12);
  const content = progress(frame, start + 8, 12);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h }}>
      <div style={{ position: 'absolute', inset: 0, borderRadius: radius, background: toneFill[tone], opacity: fill }} />
      <svg width={w} height={h} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
        <rect
          x={1}
          y={1}
          width={w - 2}
          height={h - 2}
          rx={radius}
          fill="none"
          stroke={toneStroke[tone]}
          strokeWidth={2}
          pathLength={1}
          strokeDasharray={dashed ? undefined : 1}
          strokeDashoffset={dashed ? undefined : 1 - draw}
          opacity={dashed ? draw : 1}
          style={dashed ? { strokeDasharray: '8 8' } : undefined}
        />
      </svg>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          opacity: content,
          transform: `translateY(${(1 - content) * 8}px)`,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          padding: '0 28px',
          ...style,
        }}
      >
        {children}
      </div>
    </div>
  );
};

// Title + optional subtitle, the usual content of a Box.
export const BoxText: React.FC<{ title: string; sub?: string; size?: number; mono?: boolean; tone?: 'text' | 'accent' | 'danger'; align?: 'left' | 'center' }> = ({
  title,
  sub,
  size = 34,
  mono = false,
  tone = 'text',
  align = 'left',
}) => (
  <div style={{ textAlign: align }}>
    <div
      style={{
        fontFamily: mono ? font.mono : font.sans,
        fontSize: size,
        fontWeight: mono ? 500 : 600,
        color: tone === 'accent' ? color.accent : tone === 'danger' ? color.danger : color.text,
        letterSpacing: mono ? 0 : '-0.01em',
      }}
    >
      {title}
    </div>
    {sub ? (
      <div style={{ fontFamily: font.sans, fontSize: Math.round(size * 0.62), color: color.muted, marginTop: 8, lineHeight: 1.35 }}>
        {sub}
      </div>
    ) : null}
  </div>
);

type Pt = [number, number];

function pathFrom(points: Pt[]) {
  return points.map(([px, py], i) => `${i === 0 ? 'M' : 'L'} ${px} ${py}`).join(' ');
}

// A line (or bent line) that draws from its first point to its last, with an arrowhead.
export const Wire: React.FC<{
  points: Pt[];
  at: number;
  len?: number;
  tone?: Tone;
  arrow?: boolean;
  dashed?: boolean;
  width?: number;
}> = ({ points, at: start, len = 16, tone = 'default', arrow = true, dashed = false, width = 2 }) => {
  const p = progress(useCurrentFrame(), start, len);
  const stroke = tone === 'default' ? color.lineStrong : toneStroke[tone];
  const [x1, y1] = points[points.length - 2];
  const [x2, y2] = points[points.length - 1];
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const head = 12;
  const a1: Pt = [x2 - head * Math.cos(angle - 0.45), y2 - head * Math.sin(angle - 0.45)];
  const a2: Pt = [x2 - head * Math.cos(angle + 0.45), y2 - head * Math.sin(angle + 0.45)];
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none' }}>
      {dashed ? (
        <path d={pathFrom(points)} fill="none" stroke={stroke} strokeWidth={width} strokeDasharray="7 8" opacity={p} />
      ) : (
        <path
          d={pathFrom(points)}
          fill="none"
          stroke={stroke}
          strokeWidth={width}
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={1 - p}
          strokeLinejoin="round"
        />
      )}
      {arrow ? (
        <path
          d={`M ${a1[0]} ${a1[1]} L ${x2} ${y2} L ${a2[0]} ${a2[1]}`}
          fill="none"
          stroke={stroke}
          strokeWidth={width}
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={interpolate(p, [0.85, 1], [0, 1], { extrapolateLeft: 'clamp' })}
        />
      ) : null}
    </svg>
  );
};

// Position along a polyline at progress t (0..1).
export function pointAlong(points: Pt[], t: number): Pt {
  const lengths = points.slice(1).map((pt, i) => Math.hypot(pt[0] - points[i][0], pt[1] - points[i][1]));
  const total = lengths.reduce((a, b) => a + b, 0);
  let remaining = Math.max(0, Math.min(1, t)) * total;
  for (let i = 0; i < lengths.length; i++) {
    if (remaining <= lengths[i] || i === lengths.length - 1) {
      const k = lengths[i] === 0 ? 0 : remaining / lengths[i];
      return [points[i][0] + (points[i + 1][0] - points[i][0]) * k, points[i][1] + (points[i + 1][1] - points[i][1]) * k];
    }
    remaining -= lengths[i];
  }
  return points[points.length - 1];
}

// A dot travelling along a path between two frames (a request moving through the system).
export const Packet: React.FC<{ points: Pt[]; from: number; to: number; tone?: 'accent' | 'text' | 'danger'; size?: number }> = ({
  points,
  from,
  to,
  tone = 'accent',
  size = 18,
}) => {
  const frame = useCurrentFrame();
  if (frame < from || frame > to + 6) return null;
  const t = interpolate(frame, [from, to], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic) });
  const [px, py] = pointAlong(points, t);
  const fade = interpolate(frame, [from, from + 4, to, to + 6], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const fill = tone === 'accent' ? color.accent : tone === 'danger' ? color.danger : color.text;
  return (
    <div
      style={{
        position: 'absolute',
        left: px - size / 2,
        top: py - size / 2,
        width: size,
        height: size,
        borderRadius: size,
        background: fill,
        opacity: fade,
      }}
    />
  );
};

// ---------- Tables, code, numbers ----------

export type Row = { name: string; type?: string; tone?: 'accent' | 'muted' | 'text' | 'danger'; at?: number };

// A database table card: name on top, one row per column. Rows appear one after another.
export const TableCard: React.FC<{
  x: number;
  y: number;
  w: number;
  title: string;
  rows: Row[];
  at: number;
  step?: number;
  tone?: Tone;
  rowH?: number;
}> = ({ x, y, w, title, rows, at: start, step = 5, tone = 'default', rowH = 50 }) => {
  const frame = useCurrentFrame();
  const headH = 62;
  const h = headH + rows.length * rowH + 8;
  return (
    <Box x={x} y={y} w={w} h={h} at={start} tone={tone} style={{ padding: 0, justifyContent: 'flex-start' }}>
      <div
        style={{
          height: headH,
          display: 'flex',
          alignItems: 'center',
          padding: '0 24px',
          borderBottom: `1px solid ${tone === 'accent' ? 'rgba(59,130,246,0.35)' : color.line}`,
          fontFamily: font.sans,
          fontSize: 30,
          fontWeight: 600,
          color: tone === 'accent' ? color.accent : color.text,
        }}
      >
        {title}
      </div>
      {rows.map((row, i) => {
        const p = progress(frame, row.at ?? start + 12 + i * step, 10);
        const nameColor =
          row.tone === 'accent' ? color.accent : row.tone === 'danger' ? color.danger : row.tone === 'muted' ? color.faint : color.text;
        return (
          <div
            key={row.name}
            style={{
              height: rowH,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '0 24px',
              opacity: p,
              transform: `translateX(${(1 - p) * -10}px)`,
            }}
          >
            <span style={{ fontFamily: font.mono, fontSize: 24, color: nameColor }}>{row.name}</span>
            {row.type ? <span style={{ fontFamily: font.mono, fontSize: 20, color: color.muted }}>{row.type}</span> : null}
          </div>
        );
      })}
    </Box>
  );
};

export type Token = string | [string, 'muted' | 'accent' | 'danger' | 'text' | 'string'];
export type CodeLine = Token[] | string;

const tokenColor = {
  muted: color.faint,
  accent: color.accent,
  danger: color.danger,
  text: color.text,
  string: '#c9d1d9',
};

// A code / terminal panel whose lines appear one by one.
export const Code: React.FC<{
  x: number;
  y: number;
  w: number;
  lines: CodeLine[];
  at: number;
  step?: number;
  size?: number;
  title?: string;
  lineAt?: number[]; // optional explicit frame for each line
}> = ({ x, y, w, lines, at: start, step = 4, size = 26, title, lineAt }) => {
  const frame = useCurrentFrame();
  const lineH = Math.round(size * 1.6);
  const titleH = title ? 52 : 0;
  const h = titleH + lines.length * lineH + 48;
  return (
    <Box x={x} y={y} w={w} h={h} at={start} style={{ padding: 0, justifyContent: 'flex-start' }}>
      {title ? (
        <div
          style={{
            height: titleH,
            display: 'flex',
            alignItems: 'center',
            padding: '0 26px',
            borderBottom: `1px solid ${color.line}`,
            fontFamily: font.mono,
            fontSize: 20,
            color: color.muted,
          }}
        >
          {title}
        </div>
      ) : null}
      <div style={{ padding: '24px 28px' }}>
        {lines.map((line, i) => {
          const p = progress(frame, lineAt?.[i] ?? start + 10 + i * step, 8);
          const tokens: Token[] = typeof line === 'string' ? [line] : line;
          return (
            <div key={i} style={{ height: lineH, display: 'flex', alignItems: 'center', opacity: p, whiteSpace: 'pre' }}>
              {tokens.map((tok, j) => {
                const [text, tone] = typeof tok === 'string' ? [tok, 'text' as const] : tok;
                return (
                  <span key={j} style={{ fontFamily: font.mono, fontSize: size, color: tokenColor[tone] }}>
                    {text}
                  </span>
                );
              })}
            </div>
          );
        })}
      </div>
    </Box>
  );
};

// A number that counts up to its value.
export const Counter: React.FC<{ value: number; at: number; len?: number; decimals?: number; prefix?: string; suffix?: string; style?: CSSProperties }> = ({
  value,
  at: start,
  len = 30,
  decimals = 0,
  prefix = '',
  suffix = '',
  style,
}) => {
  const p = progress(useCurrentFrame(), start, len);
  const shown = (value * p).toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  return (
    <span style={{ fontVariantNumeric: 'tabular-nums', ...style }}>
      {prefix}
      {shown}
      {suffix}
    </span>
  );
};

export const Chip: React.FC<{ children: ReactNode; tone?: 'default' | 'accent' | 'danger'; size?: number; mono?: boolean }> = ({
  children,
  tone = 'default',
  size = 24,
  mono = false,
}) => (
  <span
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      height: size * 1.9,
      padding: `0 ${size * 0.8}px`,
      borderRadius: 999,
      border: `1.5px solid ${tone === 'accent' ? color.accent : tone === 'danger' ? color.danger : color.lineStrong}`,
      background: tone === 'accent' ? color.accentSoft : tone === 'danger' ? color.dangerSoft : 'transparent',
      color: tone === 'accent' ? color.accent : tone === 'danger' ? color.danger : color.text,
      fontFamily: mono ? font.mono : font.sans,
      fontSize: size,
      fontWeight: 500,
      whiteSpace: 'nowrap',
    }}
  >
    {children}
  </span>
);

// An app screenshot in a thin frame (no shadow).
export const Shot: React.FC<{ src: string; x: number; y: number; w: number; h: number; at: number; objectPosition?: string; style?: CSSProperties }> = ({
  src,
  x,
  y,
  w,
  h,
  at: start,
  objectPosition = 'top left',
  style,
}) => {
  const p = progress(useCurrentFrame(), start, 18);
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: w,
        height: h,
        borderRadius: 14,
        overflow: 'hidden',
        border: `1.5px solid ${color.lineStrong}`,
        opacity: p,
        transform: `translateY(${(1 - p) * 30}px)`,
        background: color.surface,
        ...style,
      }}
    >
      <Img src={staticFile(src)} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition }} />
    </div>
  );
};

// Horizontal shake that settles (used when the database or validation rejects something).
export function shake(frame: number, start: number, len = 14, amount = 14) {
  if (frame < start || frame > start + len) return 0;
  const t = (frame - start) / len;
  return Math.sin(t * Math.PI * 5) * amount * (1 - t);
}

export const Fill: React.FC<{ children: ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;
