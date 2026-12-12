// Scenes 20-26: taking attendance, saving it, the percentage, grades and averages.
import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { color, font } from '../theme';
import { at, Box, BoxText, Chip, Code, Counter, Fill, Header, Label, progress, Reveal, type SceneProps, shake, Wire } from '../components';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

// Real CS101 students from the seed (first six by name), with their real grades.
const CS101 = [
  { name: 'Aisha Khan', roll: 'EMS-001', a1: 16, q1: 8, mid: 80.5 },
  { name: 'Arjun Nguyen', roll: 'EMS-027', a1: 15.5, q1: 8, mid: 71.5 },
  { name: 'Connor Garcia', roll: 'EMS-029', a1: 18.5, q1: 10, mid: 98 },
  { name: 'Daniel Kim', roll: 'EMS-004', a1: 15, q1: 8, mid: 80 },
  { name: 'Elena Rossi', roll: 'EMS-005', a1: 17, q1: 8.5, mid: 84.5 },
  { name: 'Ethan Iyer', roll: 'EMS-031', a1: 17, q1: 9.5, mid: 95.5 },
];

type Status = 'Present' | 'Late' | 'Absent' | null;

const Segmented: React.FC<{ value: Status }> = ({ value }) => (
  <div style={{ display: 'flex', border: `1.5px solid ${color.lineStrong}`, borderRadius: 10, overflow: 'hidden' }}>
    {(['Present', 'Late', 'Absent'] as const).map((s, i) => {
      const on = value === s;
      const danger = s === 'Absent';
      return (
        <div
          key={s}
          style={{
            width: 150,
            height: 50,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: font.sans,
            fontSize: 22,
            fontWeight: on ? 600 : 450,
            color: on ? (danger ? color.danger : color.accent) : color.muted,
            background: on ? (danger ? color.dangerSoft : color.accentSoft) : 'transparent',
            borderLeft: i === 0 ? 'none' : `1.5px solid ${color.lineStrong}`,
          }}
        >
          {s}
        </div>
      );
    })}
  </div>
);

// 20. The attendance sheet
export const S20: React.FC<SceneProps> = ({ dur }) => {
  const frame = useCurrentFrame();
  const dateAt = at(dur, 0.2);
  const markAll = at(dur, 0.5);
  const late = at(dur, 0.68);
  const absent = at(dur, 0.8);
  const pressed = frame >= markAll && frame < markAll + 8;
  const statusFor = (i: number): Status => {
    if (i === 2 && frame >= late) return 'Late';
    if (i === 3 && frame >= absent) return 'Absent';
    return frame >= markAll + i ? 'Present' : null;
  };
  return (
    <Fill>
      <Header kicker="Attendance എടുക്കുന്നത്" title="Pick a date, mark each student" />
      <Box x={140} y={290} w={1640} h={660} at={0} style={{ justifyContent: 'flex-start', padding: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '26px 32px', borderBottom: `1px solid ${color.line}` }}>
          <div style={{ whiteSpace: 'nowrap' }}>
            <div style={{ fontFamily: font.sans, fontSize: 30, fontWeight: 600, color: color.text }}>Attendance · Introduction to Programming</div>
            <div style={{ fontFamily: font.sans, fontSize: 21, color: color.muted, marginTop: 4 }}>CS101 · 20 students</div>
          </div>
          <div style={{ display: 'flex', gap: 14, alignItems: 'center', whiteSpace: 'nowrap' }}>
            <div
              style={{
                height: 50,
                padding: '0 20px',
                display: 'flex',
                alignItems: 'center',
                border: `1.5px solid ${frame >= dateAt && frame < dateAt + 20 ? color.accent : color.lineStrong}`,
                borderRadius: 10,
                fontFamily: font.sans,
                fontSize: 22,
                color: color.text,
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              {frame >= dateAt ? '11 Dec 2026' : 'Pick a date'}
            </div>
            <div
              style={{
                height: 50,
                padding: '0 20px',
                display: 'flex',
                alignItems: 'center',
                border: `1.5px solid ${pressed ? color.accent : color.lineStrong}`,
                background: pressed ? color.accentSoft : 'transparent',
                borderRadius: 10,
                fontFamily: font.sans,
                fontSize: 22,
                color: color.text,
              }}
            >
              Mark everyone present
            </div>
            <div style={{ height: 50, padding: '0 22px', display: 'flex', alignItems: 'center', borderRadius: 10, background: color.accent, fontFamily: font.sans, fontSize: 22, fontWeight: 600, color: '#fff' }}>
              Save attendance
            </div>
          </div>
        </div>
        {CS101.map((s, i) => {
          const p = progress(frame, 8 + i * 3, 10);
          return (
            <div
              key={s.roll}
              style={{
                height: 84,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '0 32px',
                borderBottom: i === CS101.length - 1 ? 'none' : `1px solid ${color.line}`,
                opacity: p,
              }}
            >
              <div>
                <span style={{ fontFamily: font.sans, fontSize: 27, color: color.text, fontWeight: 500 }}>{s.name}</span>
                <span style={{ fontFamily: font.mono, fontSize: 20, color: color.faint, marginLeft: 18 }}>{s.roll}</span>
              </div>
              <Segmented value={statusFor(i)} />
            </div>
          );
        })}
      </Box>
    </Fill>
  );
};

// 21. One PUT for the whole class
export const S21: React.FC<SceneProps> = ({ dur }) => {
  const send = at(dur, 0.3);
  return (
    <Fill>
      <Header kicker="ഒറ്റ PUT request" title="Save sends the whole class at once" />
      <Code
        x={140}
        y={310}
        w={860}
        at={0}
        step={3}
        size={24}
        title="PUT /api/courses/:courseId/attendance"
        lines={[
          '{',
          ['  "date": ', ['"2026-12-11"', 'string'], ','],
          '  "records": [',
          ['    { "studentId": "…", "status": ', ['"PRESENT"', 'accent'], ' },'],
          ['    { "studentId": "…", "status": ', ['"LATE"', 'accent'], ' },'],
          [['    … 18 more', 'muted']],
          '  ]',
          '}',
        ]}
      />
      <Wire points={[[1000, 470], [1120, 470]]} at={send} len={14} />
      <Box x={1120} y={400} w={360} h={140} at={send + 8} tone="accent" style={{ alignItems: 'center' }}>
        <BoxText title="attendance.service" mono size={26} tone="accent" align="center" />
      </Box>
      <Reveal at={send + 22} style={{ position: 'absolute', left: 1120, top: 572 }}>
        <Chip tone="accent" mono size={24}>
          {'{ "data": { "saved": 20 } }'}
        </Chip>
      </Reveal>
      <Box x={140} y={780} w={1640} h={120} at={at(dur, 0.6)} tone="danger" style={{ flexDirection: 'row', alignItems: 'center', gap: 28 }}>
        <span style={{ fontFamily: font.sans, fontSize: 34, fontWeight: 700, color: color.danger }}>400</span>
        <span style={{ fontFamily: font.sans, fontSize: 28, color: color.text }}>A student who is not enrolled in the course is in the list:</span>
        <span style={{ fontFamily: font.mono, fontSize: 22, color: color.muted }}>Some students are not enrolled in this course</span>
      </Box>
    </Fill>
  );
};

// 22. Upsert in one transaction
const SAVED = [
  { name: 'Aisha Khan', first: 'PRESENT', second: 'ABSENT' },
  { name: 'Arjun Nguyen', first: 'PRESENT', second: 'PRESENT' },
  { name: 'Connor Garcia', first: 'LATE', second: 'LATE' },
];

export const S22: React.FC<SceneProps> = ({ dur }) => {
  const frame = useCurrentFrame();
  const first = at(dur, 0.18);
  const second = at(dur, 0.6);
  const changed = frame >= second;
  return (
    <Fill>
      <Header kicker="ഒരു transaction-ൽ upsert" title="Saved together, never duplicated" />
      <Code
        x={140}
        y={300}
        w={1000}
        at={0}
        step={3}
        size={23}
        title="attendance.service.ts"
        lines={[
          [['await prisma.', 'text'], ['$transaction', 'accent'], '('],
          '  input.records.map((record) =>',
          [['    prisma.attendance.', 'text'], ['upsert', 'accent'], '({'],
          ['      where: { ', ['enrollmentId_date', 'accent'], ': { enrollmentId, date } },'],
          '      create: { enrollmentId, date, status },',
          '      update: { status },',
          '    }),',
          '  ),',
          ');',
        ]}
      />
      <Reveal at={first} style={{ position: 'absolute', left: 1220, top: 310 }}>
        <Label size={24} tone="text" weight={600}>
          CS101 · 2026-12-11
        </Label>
      </Reveal>
      {SAVED.map((r, i) => {
        const p = progress(frame, first + 4 + i * 3, 10);
        const flash = changed && r.first !== r.second ? interpolate(frame, [second, second + 6, second + 30], [0, 1, 0.35], clamp) : 0;
        const value = changed ? r.second : r.first;
        return (
          <div
            key={r.name}
            style={{
              position: 'absolute',
              left: 1220,
              top: 370 + i * 74,
              width: 560,
              height: 62,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '0 20px',
              borderRadius: 10,
              border: `1.5px solid ${color.line}`,
              background: `rgba(59,130,246,${0.16 * flash})`,
              opacity: p,
            }}
          >
            <span style={{ fontFamily: font.sans, fontSize: 24, color: color.text }}>{r.name}</span>
            <span style={{ fontFamily: font.mono, fontSize: 22, color: value === 'ABSENT' ? color.danger : color.accent }}>{value}</span>
          </div>
        );
      })}
      <Reveal at={first + 14} style={{ position: 'absolute', left: 1220, top: 610 }}>
        <Label size={24}>1st save: 20 rows created</Label>
      </Reveal>
      <Reveal at={second + 8} style={{ position: 'absolute', left: 1220, top: 656 }}>
        <Label size={24} tone="text">
          2nd save: the same 20 rows, updated
        </Label>
      </Reveal>
      <Reveal at={at(dur, 0.82)} style={{ position: 'absolute', left: 1220, top: 730 }}>
        <div style={{ fontFamily: font.sans, fontSize: 30, color: color.text }}>
          Rows for this date: <span style={{ color: color.accent, fontWeight: 650 }}>20</span>
          <span style={{ color: color.faint }}>, not 40</span>
        </div>
      </Reveal>
    </Fill>
  );
};

// 23. Attendance percentage
export const S23: React.FC<SceneProps> = ({ dur }) => {
  const frame = useCurrentFrame();
  const cells = [...Array(17).fill('P'), 'L', 'A', 'A', 'A'] as const;
  const group = at(dur, 0.55);
  const g = progress(frame, group, 16);
  const cellW = 64;
  const gap = 10;
  return (
    <Fill>
      <Header kicker="Late-ഉം attended ആണ്" title="(PRESENT + LATE) ÷ total" />
      <Reveal at={2} style={{ position: 'absolute', left: 140, top: 320 }}>
        <Label size={28} tone="text" weight={600}>
          Aisha Khan · CS101 · 21 class days
        </Label>
      </Reveal>
      {cells.map((c, i) => {
        const p = progress(frame, at(dur, 0.06) + i * 1.5, 8);
        const style =
          c === 'P'
            ? { background: color.accent, border: `2px solid ${color.accent}` }
            : c === 'L'
              ? { background: color.accentSoft, border: `2px solid ${color.accent}` }
              : { background: 'transparent', border: `2px solid ${color.lineStrong}` };
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: 140 + i * (cellW + gap),
              top: 400,
              width: cellW,
              height: cellW,
              borderRadius: 10,
              opacity: p,
              transform: `scale(${0.8 + 0.2 * p})`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: font.sans,
              fontSize: 22,
              fontWeight: 600,
              color: c === 'P' ? '#fff' : c === 'L' ? color.accent : color.muted,
              ...style,
            }}
          >
            {c}
          </div>
        );
      })}
      {/* bracket under the attended days */}
      <div style={{ position: 'absolute', left: 140, top: 486, width: (18 * (cellW + gap) - gap) * g, height: 3, background: color.accent }} />
      <div style={{ position: 'absolute', left: 140 + 18 * (cellW + gap), top: 486, width: (3 * (cellW + gap) - gap) * g, height: 3, background: color.lineStrong }} />
      <Reveal at={group + 6} style={{ position: 'absolute', left: 140, top: 506 }}>
        <Label size={26} tone="accent">
          17 present + 1 late = 18 attended
        </Label>
      </Reveal>
      <Reveal at={group + 6} style={{ position: 'absolute', left: 140 + 18 * (cellW + gap), top: 506 }}>
        <Label size={26}>3 absent</Label>
      </Reveal>
      <Reveal at={at(dur, 0.72)} style={{ position: 'absolute', left: 140, top: 640 }}>
        <div style={{ fontFamily: font.sans, fontSize: 120, fontWeight: 700, color: color.text, letterSpacing: '-0.04em', lineHeight: 1 }}>
          <span style={{ color: color.muted, fontWeight: 500 }}>18 ÷ 21 = </span>
          <Counter value={85.7} decimals={1} suffix="%" at={at(dur, 0.72)} len={24} />
        </div>
      </Reveal>
      <Reveal at={at(dur, 0.84)} style={{ position: 'absolute', left: 140, top: 800 }}>
        <Label size={26}>Rounded to one decimal, in utils/stats.ts.</Label>
      </Reveal>
    </Fill>
  );
};

// 24. Assessments and max score
export const S24: React.FC<SceneProps> = ({ dur }) => {
  const frame = useCurrentFrame();
  const bad = at(dur, 0.7);
  const isBad = frame >= bad;
  const items = [
    { n: 'Assignment 1', m: 20, t: 0.14 },
    { n: 'Quiz 1', m: 10, t: 0.26 },
    { n: 'Midterm', m: 100, t: 0.38 },
  ];
  return (
    <Fill>
      <Header kicker="മൂന്ന് assessments" title="Each assessment has a max score" />
      {items.map((it, i) => (
        <Box key={it.n} x={140 + i * 560} y={320} w={520} h={190} at={at(dur, it.t)}>
          <div style={{ fontFamily: font.sans, fontSize: 36, fontWeight: 600, color: color.text }}>{it.n}</div>
          <div style={{ fontFamily: font.sans, fontSize: 64, fontWeight: 650, color: color.accent, marginTop: 6, letterSpacing: '-0.02em' }}>/ {it.m}</div>
        </Box>
      ))}
      <Reveal at={at(dur, 0.6)} style={{ position: 'absolute', left: 140, top: 590 }}>
        <Label size={24}>Quiz 1 · Aisha Khan</Label>
      </Reveal>
      <div style={{ position: 'absolute', left: 140, top: 640, transform: `translateX(${shake(frame, bad, 16, 14)}px)` }}>
        <Box x={0} y={0} w={460} h={120} at={at(dur, 0.6)} tone={isBad ? 'danger' : 'default'} style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
          <span style={{ fontFamily: font.sans, fontSize: 60, fontWeight: 650, color: isBad ? color.danger : color.text, fontVariantNumeric: 'tabular-nums' }}>12</span>
          <span style={{ fontFamily: font.sans, fontSize: 40, color: color.muted }}>/ 10</span>
        </Box>
      </div>
      <Box x={660} y={640} w={1120} h={120} at={bad + 4} tone="danger" style={{ justifyContent: 'center' }}>
        <div style={{ fontFamily: font.mono, fontSize: 28, color: color.danger }}>400 VALIDATION_ERROR</div>
        <div style={{ fontFamily: font.sans, fontSize: 26, color: color.text, marginTop: 8 }}>A score cannot be higher than the max score</div>
      </Box>
      <Reveal at={bad + 20} style={{ position: 'absolute', left: 140, top: 810 }}>
        <Label size={24} mono>
          grades.schema.ts · checked by Zod before the service runs
        </Label>
      </Reveal>
    </Fill>
  );
};

// 25. Gradebook: one editable column
export const S25: React.FC<SceneProps> = ({ dur }) => {
  const frame = useCurrentFrame();
  const select = at(dur, 0.12);
  const dim = interpolate(frame, [select + 6, select + 20], [1, 0.32], clamp);
  const tint = progress(frame, select, 14);
  const cols = [
    { label: 'Assignment 1', max: 20, key: 'a1' as const, x: 760 },
    { label: 'Quiz 1', max: 10, key: 'q1' as const, x: 1120 },
    { label: 'Midterm', max: 100, key: 'mid' as const, x: 1440 },
  ];
  const rows = CS101.slice(0, 5);
  return (
    <Fill>
      <Header kicker="Gradebook" title="Pick an assessment, edit one column" />
      <Box x={140} y={290} w={1640} h={590} at={0} style={{ justifyContent: 'flex-start', padding: 0 }}>
        <div />
      </Box>
      {/* selected column tint */}
      <div style={{ position: 'absolute', left: cols[0].x - 30, top: 291, width: 300, height: 588, background: color.accentSoft, opacity: tint, borderLeft: `2px solid ${color.accent}`, borderRight: `2px solid ${color.accent}` }} />
      <Reveal at={6} style={{ position: 'absolute', left: 180, top: 316 }}>
        <span style={{ fontFamily: font.sans, fontSize: 24, fontWeight: 600, color: color.muted }}>Student</span>
      </Reveal>
      {cols.map((c, i) => (
        <Reveal key={c.key} at={6} style={{ position: 'absolute', left: c.x, top: 316, opacity: i === 0 ? 1 : dim }}>
          <span style={{ fontFamily: font.sans, fontSize: 24, fontWeight: 600, color: i === 0 && tint > 0.5 ? color.accent : color.muted }}>
            {c.label} <span style={{ fontWeight: 400 }}>/ {c.max}</span>
          </span>
        </Reveal>
      ))}
      {rows.map((r, ri) => {
        const y = 380 + ri * 96;
        const p = progress(frame, 10 + ri * 3, 10);
        return (
          <div key={r.roll} style={{ opacity: p }}>
            <div style={{ position: 'absolute', left: 140, top: y - 10, width: 1640, height: 1, background: color.line }} />
            <div style={{ position: 'absolute', left: 180, top: y + 16, fontFamily: font.sans, fontSize: 28, color: color.text }}>{r.name}</div>
            {cols.map((c, i) => {
              const v = r[c.key];
              const editable = i === 0 && tint > 0.5;
              return (
                <div
                  key={c.key}
                  style={{
                    position: 'absolute',
                    left: c.x - (editable ? 14 : 0),
                    top: y + 4,
                    width: editable ? 170 : 200,
                    height: 58,
                    display: 'flex',
                    alignItems: 'center',
                    padding: editable ? '0 14px' : 0,
                    border: editable ? `1.5px solid ${color.lineStrong}` : 'none',
                    background: editable ? color.bg : 'transparent',
                    borderRadius: 8,
                    fontFamily: font.sans,
                    fontSize: 28,
                    color: color.text,
                    fontVariantNumeric: 'tabular-nums',
                    opacity: i === 0 ? 1 : dim,
                  }}
                >
                  {v}
                </div>
              );
            })}
          </div>
        );
      })}
      <Reveal at={at(dur, 0.6)} style={{ position: 'absolute', left: 140, top: 906 }}>
        <Chip tone="accent" mono size={22}>
          PUT /api/courses/:courseId/grades · upsert on (enrollmentId, assessment)
        </Chip>
      </Reveal>
    </Fill>
  );
};

// 26. Percentages and averages
const COURSES = [
  { code: 'CS101', credits: 4, p: [80.0, 80.0, 80.5] },
  { code: 'CS201', credits: 4, p: [87.5, 85.0, 77.5] },
  { code: 'BUS120', credits: 3, p: [77.5, 80.0, 76.5] },
];

export const S26: React.FC<SceneProps> = ({ dur }) => {
  const lines = [
    { n: 'Assignment 1', s: '16 / 20', p: '80.0%' },
    { n: 'Quiz 1', s: '8 / 10', p: '80.0%' },
    { n: 'Midterm', s: '80.5 / 100', p: '80.5%' },
  ];
  const courseAvg = at(dur, 0.38);
  const right = at(dur, 0.55);
  const overall = at(dur, 0.74);
  return (
    <Fill>
      <Header kicker="Averages എങ്ങനെ" title="score ÷ maxScore, then plain averages" />
      <Reveal at={0} style={{ position: 'absolute', left: 140, top: 300 }}>
        <Label size={26} tone="text" weight={600}>
          Aisha Khan · CS101
        </Label>
      </Reveal>
      {lines.map((l, i) => (
        <Reveal key={l.n} at={at(dur, 0.05 + i * 0.07)} style={{ position: 'absolute', left: 140, top: 356 + i * 70, width: 720, display: 'flex', justifyContent: 'space-between' }}>
          <span style={{ fontFamily: font.sans, fontSize: 30, color: color.muted, width: 260 }}>{l.n}</span>
          <span style={{ fontFamily: font.sans, fontSize: 30, color: color.text, fontVariantNumeric: 'tabular-nums', width: 220 }}>{l.s}</span>
          <span style={{ fontFamily: font.sans, fontSize: 30, color: color.accent, fontVariantNumeric: 'tabular-nums', width: 140, textAlign: 'right' }}>{l.p}</span>
        </Reveal>
      ))}
      <Box x={140} y={590} w={720} h={130} at={courseAvg} tone="accent" style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ fontFamily: font.sans, fontSize: 30, color: color.text }}>Course average</span>
        <span style={{ fontFamily: font.sans, fontSize: 60, fontWeight: 700, color: color.accent, letterSpacing: '-0.02em' }}>
          <Counter value={80.2} decimals={1} suffix="%" at={courseAvg + 6} len={20} />
        </span>
      </Box>

      <Reveal at={right} style={{ position: 'absolute', left: 1000, top: 300 }}>
        <Label size={26} tone="text" weight={600}>
          All her courses
        </Label>
      </Reveal>
      {COURSES.map((c, i) => (
        <Reveal key={c.code} at={right + 4 + i * 5} style={{ position: 'absolute', left: 1000, top: 356 + i * 70, width: 780, display: 'flex', justifyContent: 'space-between' }}>
          <span style={{ fontFamily: font.sans, fontSize: 30, color: color.text, width: 170 }}>{c.code}</span>
          <span style={{ fontFamily: font.sans, fontSize: 28, color: color.muted, fontVariantNumeric: 'tabular-nums' }}>{c.p.map((v) => v.toFixed(1)).join(' · ')}</span>
          <span style={{ fontFamily: font.sans, fontSize: 24, color: color.faint, width: 140, textAlign: 'right' }}>{c.credits} credits</span>
        </Reveal>
      ))}
      <Box x={1000} y={590} w={780} h={130} at={overall} tone="accent" style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ fontFamily: font.sans, fontSize: 30, color: color.text }}>Overall average</span>
        <span style={{ fontFamily: font.sans, fontSize: 60, fontWeight: 700, color: color.accent, letterSpacing: '-0.02em' }}>
          <Counter value={80.5} decimals={1} suffix="%" at={overall + 6} len={20} />
        </span>
      </Box>
      <Reveal at={overall + 16} style={{ position: 'absolute', left: 1000, top: 750, width: 780 }}>
        <Label size={26}>Mean of all 9 percentages. Credits are not used: a decision written down in NOTES.md.</Label>
      </Reveal>
    </Fill>
  );
};
