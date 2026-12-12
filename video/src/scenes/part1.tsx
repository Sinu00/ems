// Scenes 1-9: what EMS is, roles, stack, data model, seed data.
import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { color, font, PAD_X } from '../theme';
import {
  Abs,
  at,
  Box,
  BoxText,
  Counter,
  Fill,
  Header,
  Label,
  progress,
  Reveal,
  type SceneProps,
  shake,
  Shot,
  TableCard,
  Wire,
} from '../components';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

// 1. Title
export const S01: React.FC<SceneProps> = ({ dur }) => {
  const frame = useCurrentFrame();
  const full = 'Education Management System';
  const chars = Math.round(interpolate(frame, [16, 54], [0, full.length], clamp));
  const caretOn = Math.floor(frame / 15) % 2 === 0 || chars < full.length;
  return (
    <Fill>
      <Abs x={PAD_X} y={300} w={900}>
        <Reveal at={0} y={10}>
          <div style={{ fontFamily: font.malayalam, fontSize: 40, fontWeight: 500, color: color.accent }}>ഇതാണ് EMS</div>
        </Reveal>
        <Reveal at={4}>
          <div style={{ fontFamily: font.sans, fontSize: 230, fontWeight: 700, letterSpacing: '-0.05em', color: color.text, lineHeight: 1.05 }}>
            EMS
          </div>
        </Reveal>
        <div style={{ fontFamily: font.sans, fontSize: 52, fontWeight: 450, color: color.muted, height: 70, marginTop: 6 }}>
          {full.slice(0, chars)}
          <span style={{ color: color.accent, opacity: caretOn ? 1 : 0 }}>|</span>
        </div>
        <Reveal at={at(dur, 0.55)}>
          <div style={{ fontFamily: font.sans, fontSize: 30, color: color.faint, marginTop: 40 }}>How it is built, scene by scene</div>
        </Reveal>
      </Abs>
      <Shot src="screens/01-login.png" x={1010} y={300} w={770} h={481} at={at(dur, 0.25)} />
    </Fill>
  );
};

// 2. Three roles
const ROLES = [
  { role: 'Admin', items: ['Dashboard', 'Students', 'Teachers', 'Courses'], duty: 'Manages everything', shot: 'screens/03-admin-students.png', when: 0.2 },
  { role: 'Teacher', items: ['My courses'], duty: 'Enters attendance and grades', shot: 'screens/11-teacher-attendance.png', when: 0.45 },
  { role: 'Student', items: ['Overview', 'Attendance', 'Grades'], duty: 'Sees their own records', shot: 'screens/13-student-overview.png', when: 0.74 },
];

export const S02: React.FC<SceneProps> = ({ dur }) => {
  const frame = useCurrentFrame();
  return (
    <Fill>
      <Header kicker="മൂന്ന് roles" title="Three roles, three sidebars" />
      {ROLES.map((r, i) => {
        const x = PAD_X + i * 560;
        const start = at(dur, r.when);
        return (
          <React.Fragment key={r.role}>
            <Box x={x} y={300} w={520} h={300} at={start}>
              <div style={{ position: 'absolute', top: 26, left: 28, right: 28 }}>
                <div style={{ fontFamily: font.sans, fontSize: 40, fontWeight: 600, color: color.text }}>{r.role}</div>
                <div style={{ marginTop: 18 }}>
                  {r.items.map((item, j) => {
                    const p = progress(frame, start + 12 + j * 4, 10);
                    return (
                      <div
                        key={item}
                        style={{
                          opacity: p,
                          display: 'flex',
                          alignItems: 'center',
                          gap: 14,
                          height: 46,
                          fontFamily: font.sans,
                          fontSize: 26,
                          color: j === 0 ? color.text : color.muted,
                        }}
                      >
                        <span style={{ width: 8, height: 8, borderRadius: 2, background: j === 0 ? color.accent : color.lineStrong }} />
                        {item}
                      </div>
                    );
                  })}
                </div>
              </div>
            </Box>
            <Reveal at={start + 10} style={{ position: 'absolute', left: x, top: 622, width: 520 }}>
              <div style={{ fontFamily: font.sans, fontSize: 28, color: color.text, fontWeight: 500 }}>{r.duty}</div>
            </Reveal>
            <Shot src={r.shot} x={x} y={690} w={520} h={270} at={start + 14} />
          </React.Fragment>
        );
      })}
    </Fill>
  );
};

// 3. Stack
export const S03: React.FC<SceneProps> = ({ dur }) => {
  const api = at(dur, 0.04);
  const db = at(dur, 0.36);
  const client = at(dur, 0.58);
  const lines = (items: string[], start: number) =>
    items.map((t, i) => (
      <Reveal key={t} at={start + 14 + i * 5} y={8}>
        <div style={{ fontFamily: font.sans, fontSize: 27, color: color.muted, marginTop: 10 }}>{t}</div>
      </Reveal>
    ));
  const card = (x: number, start: number, title: string, path: string, items: string[], tone: 'default' | 'accent' = 'default') => (
    <Box x={x} y={430} w={440} h={300} at={start} tone={tone} style={{ justifyContent: 'flex-start', paddingTop: 30 }}>
      <div style={{ fontFamily: font.sans, fontSize: 38, fontWeight: 600, color: color.text }}>{title}</div>
      <div style={{ fontFamily: font.mono, fontSize: 22, color: color.accent, marginTop: 6, marginBottom: 8 }}>{path}</div>
      {lines(items, start)}
    </Box>
  );
  return (
    <Fill>
      <Header kicker="ഉപയോഗിച്ച stack" title="Three parts, all TypeScript" />
      {card(140, client, 'React app', 'client/', ['React 19 + Vite', 'shadcn/ui, Tailwind', 'TanStack Query'])}
      {card(740, api, 'Express API', 'server/', ['Node + Express 5', 'TypeScript, Zod', 'JWT auth, pino logs'], 'accent')}
      {card(1340, db, 'PostgreSQL', 'Docker, port 5433', ['Prisma ORM', '7 tables', '1 migration'])}
      <Wire points={[[580, 580], [740, 580]]} at={client + 16} />
      <Wire points={[[1180, 580], [1340, 580]]} at={db + 10} />
      <Reveal at={client + 22} style={{ position: 'absolute', left: 588, top: 534 }}>
        <Label size={20} mono>
          JSON
        </Label>
      </Reveal>
      <Reveal at={db + 16} style={{ position: 'absolute', left: 1192, top: 534 }}>
        <Label size={20} mono>
          Prisma
        </Label>
      </Reveal>
      <Reveal at={at(dur, 0.85)} style={{ position: 'absolute', left: PAD_X, top: 800 }}>
        <Label size={28}>
          One repo, two npm workspaces. <span style={{ color: color.text }}>npm run dev</span> starts both.
        </Label>
      </Reveal>
    </Fill>
  );
};

// 4. Seven tables (ER overview)
const ER_W = 320;
const ER_H = 96;
const ER: Array<{ name: string; x: number; y: number }> = [
  { name: 'User', x: 800, y: 300 },
  { name: 'Student', x: 420, y: 470 },
  { name: 'Teacher', x: 1180, y: 470 },
  { name: 'Course', x: 1180, y: 640 },
  { name: 'Enrollment', x: 420, y: 640 },
  { name: 'Attendance', x: 230, y: 810 },
  { name: 'Grade', x: 610, y: 810 },
];

export const S04: React.FC<SceneProps> = ({ dur }) => {
  const t = (i: number) => at(dur, 0.28 + i * 0.075);
  return (
    <Fill>
      <Header kicker="ആകെ 7 tables" title="Seven tables" />
      {ER.map((b, i) => (
        <Box key={b.name} x={b.x} y={b.y} w={ER_W} h={ER_H} at={t(i)} tone={b.name === 'Enrollment' ? 'accent' : 'default'}>
          <BoxText title={b.name} size={32} align="center" tone={b.name === 'Enrollment' ? 'accent' : 'text'} />
        </Box>
      ))}
      <Wire arrow={false} points={[[960, 396], [960, 433], [580, 433], [580, 470]]} at={t(1) + 4} />
      <Wire arrow={false} points={[[960, 396], [960, 433], [1340, 433], [1340, 470]]} at={t(2) + 4} />
      <Wire arrow={false} points={[[1340, 566], [1340, 640]]} at={t(3) + 4} />
      <Wire arrow={false} points={[[580, 566], [580, 640]]} at={t(4) + 4} />
      <Wire arrow={false} points={[[1180, 688], [740, 688]]} at={t(4) + 8} />
      <Wire arrow={false} points={[[580, 736], [580, 773], [390, 773], [390, 810]]} at={t(5) + 4} />
      <Wire arrow={false} points={[[580, 736], [580, 773], [770, 773], [770, 810]]} at={t(6) + 4} />
      <Reveal at={t(6) + 12} style={{ position: 'absolute', left: 1180, top: 830, width: 600 }}>
        <Label size={26}>Each line is a foreign key.</Label>
      </Reveal>
    </Fill>
  );
};

// 5. User holds the login
export const S05: React.FC<SceneProps> = ({ dur }) => (
  <Fill>
    <Header kicker="Login details User table-ൽ" title="User holds the login" />
    <TableCard
      x={140}
      y={300}
      w={640}
      title="User"
      at={0}
      rows={[
        { name: 'id', type: 'uuid', at: 12 },
        { name: 'email', type: 'unique', tone: 'accent', at: at(dur, 0.12) },
        { name: 'passwordHash', type: 'bcrypt', tone: 'accent', at: at(dur, 0.2) },
        { name: 'name', type: 'text', at: at(dur, 0.24) },
        { name: 'role', type: 'ADMIN | TEACHER | STUDENT', tone: 'accent', at: at(dur, 0.3) },
      ]}
    />
    <TableCard
      x={1140}
      y={300}
      w={640}
      title="Student"
      at={at(dur, 0.55)}
      rows={[
        { name: 'userId', type: '→ User, unique', tone: 'accent' },
        { name: 'rollNumber', type: 'EMS-001' },
        { name: 'yearOfStudy', type: '1-4' },
      ]}
    />
    <TableCard
      x={1140}
      y={640}
      w={640}
      title="Teacher"
      at={at(dur, 0.68)}
      rows={[
        { name: 'userId', type: '→ User, unique', tone: 'accent' },
        { name: 'employeeId', type: 'unique' },
        { name: 'department', type: 'text' },
      ]}
    />
    <Wire points={[[780, 460], [960, 460], [960, 410], [1140, 410]]} at={at(dur, 0.55)} arrow={false} />
    <Wire points={[[780, 460], [960, 460], [960, 750], [1140, 750]]} at={at(dur, 0.68)} arrow={false} />
    <Reveal at={at(dur, 0.8)} style={{ position: 'absolute', left: 140, top: 680, width: 640 }}>
      <Label size={28}>Student and Teacher are profiles. Each points to exactly one User.</Label>
    </Reveal>
  </Fill>
);

// 6. Enrollment is the centre
export const S06: React.FC<SceneProps> = ({ dur }) => (
  <Fill>
    <Header kicker="ഈ model-ന്റെ center" title="Enrollment is the centre" />
    <TableCard
      x={760}
      y={320}
      w={400}
      title="Enrollment"
      tone="accent"
      at={at(dur, 0.03)}
      rows={[
        { name: 'id' },
        { name: 'studentId', tone: 'accent', at: at(dur, 0.2) },
        { name: 'courseId', tone: 'accent', at: at(dur, 0.3) },
        { name: 'enrolledAt', at: at(dur, 0.34) },
      ]}
    />
    <Box x={190} y={380} w={340} h={110} at={at(dur, 0.2)}>
      <BoxText title="Student" sub="Aisha Khan" size={32} />
    </Box>
    <Box x={1390} y={380} w={340} h={110} at={at(dur, 0.3)}>
      <BoxText title="Course" sub="CS101" size={32} />
    </Box>
    <Wire points={[[760, 435], [530, 435]]} at={at(dur, 0.22)} />
    <Wire points={[[1160, 435], [1390, 435]]} at={at(dur, 0.32)} />
    <TableCard
      x={300}
      y={700}
      w={520}
      title="Attendance"
      at={at(dur, 0.6)}
      rows={[{ name: 'enrollmentId', tone: 'accent' }, { name: 'date', type: 'date' }, { name: 'status', type: 'PRESENT | LATE | ABSENT' }]}
    />
    <TableCard
      x={1100}
      y={700}
      w={520}
      title="Grade"
      at={at(dur, 0.72)}
      rows={[{ name: 'enrollmentId', tone: 'accent' }, { name: 'assessment', type: 'text' }, { name: 'score / maxScore', type: 'decimal' }]}
    />
    <Wire points={[[960, 592], [960, 646], [560, 646], [560, 700]]} at={at(dur, 0.6)} />
    <Wire points={[[960, 592], [960, 646], [1360, 646], [1360, 700]]} at={at(dur, 0.72)} />
  </Fill>
);

// 7. Unique constraints stop duplicates
type Cell = { text: string; w: number };

const GridRow: React.FC<{ cells: Cell[]; x: number; y: number; at: number; header?: boolean; reject?: number }> = ({ cells, x, y, at: start, header = false, reject }) => {
  const frame = useCurrentFrame();
  const p = progress(frame, start, 12);
  const rejected = reject !== undefined && frame >= reject;
  const dx = reject !== undefined ? (1 - p) * 120 + shake(frame, reject, 16, 16) : 0;
  const settle = reject !== undefined ? interpolate(frame, [reject + 16, reject + 30], [1, 0.45], clamp) : 1;
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        display: 'flex',
        height: 62,
        alignItems: 'center',
        opacity: p * settle,
        transform: `translateX(${dx}px)`,
        borderBottom: header ? `1.5px solid ${color.lineStrong}` : `1px solid ${color.line}`,
        background: rejected ? color.dangerSoft : 'transparent',
        borderRadius: rejected ? 8 : 0,
      }}
    >
      {cells.map((c) => (
        <div
          key={c.text + c.w}
          style={{
            width: c.w,
            padding: '0 18px',
            fontFamily: header ? font.sans : font.mono,
            fontSize: header ? 22 : 26,
            fontWeight: header ? 600 : 400,
            color: header ? color.muted : rejected ? color.danger : color.text,
            textDecoration: rejected && frame > (reject ?? 0) + 16 ? 'line-through' : 'none',
          }}
        >
          {c.text}
        </div>
      ))}
    </div>
  );
};

export const S07: React.FC<SceneProps> = ({ dur }) => {
  const l = at(dur, 0.05);
  const lDup = at(dur, 0.3);
  const r = at(dur, 0.52);
  const rDup = at(dur, 0.72);
  const L = (a: string, b: string): Cell[] => [
    { text: a, w: 360 },
    { text: b, w: 300 },
  ];
  const R = (a: string, b: string, c: string): Cell[] => [
    { text: a, w: 250 },
    { text: b, w: 200 },
    { text: c, w: 230 },
  ];
  return (
    <Fill>
      <Header kicker="Duplicates ഇല്ല" title="The database blocks duplicates" />
      <Reveal at={l} style={{ position: 'absolute', left: 140, top: 300 }}>
        <Label size={30} tone="text" weight={600}>
          Enrollment
        </Label>
      </Reveal>
      <GridRow header x={140} y={350} at={l} cells={L('student', 'course')} />
      <GridRow x={140} y={412} at={l + 6} cells={L('Aisha Khan', 'CS101')} />
      <GridRow x={140} y={474} at={l + 10} cells={L('Aisha Khan', 'CS201')} />
      <GridRow x={140} y={536} at={l + 14} cells={L('Aisha Khan', 'BUS120')} />
      <GridRow x={140} y={598} at={lDup} reject={lDup + 12} cells={L('Aisha Khan', 'CS101')} />
      <Reveal at={lDup + 16} style={{ position: 'absolute', left: 140, top: 700 }}>
        <div style={{ fontFamily: font.mono, fontSize: 24, color: color.accent }}>@@unique([studentId, courseId])</div>
        <div style={{ fontFamily: font.sans, fontSize: 24, color: color.muted, marginTop: 12 }}>API answers 409: Student is already enrolled</div>
      </Reveal>

      <Reveal at={r} style={{ position: 'absolute', left: 1040, top: 300 }}>
        <Label size={30} tone="text" weight={600}>
          Attendance <span style={{ color: color.muted, fontWeight: 400 }}>· Aisha Khan, CS101</span>
        </Label>
      </Reveal>
      <GridRow header x={1040} y={350} at={r} cells={R('date', 'status', '')} />
      <GridRow x={1040} y={412} at={r + 6} cells={R('2026-12-10', 'PRESENT', '')} />
      <GridRow x={1040} y={474} at={r + 10} cells={R('2026-12-11', 'LATE', '')} />
      <GridRow x={1040} y={536} at={rDup} reject={rDup + 12} cells={R('2026-12-11', 'ABSENT', '')} />
      <Reveal at={rDup + 16} style={{ position: 'absolute', left: 1040, top: 700 }}>
        <div style={{ fontFamily: font.mono, fontSize: 24, color: color.accent }}>@@unique([enrollmentId, date])</div>
        <div style={{ fontFamily: font.sans, fontSize: 24, color: color.muted, marginTop: 12 }}>One row per student, per course, per day</div>
      </Reveal>
    </Fill>
  );
};

// 8. What delete does
const Fading: React.FC<{ x: number; y: number; w: number; h: number; at: number; gone: number; title: string; sub?: string }> = ({ x, y, w, h, at: start, gone, title, sub }) => {
  const frame = useCurrentFrame();
  const g = progress(frame, gone, 12);
  return (
    <div style={{ opacity: 1 - g * 0.75 }}>
      <Box x={x} y={y} w={w} h={h} at={start} tone={g > 0.5 ? 'muted' : 'default'}>
        <div style={{ textDecoration: g > 0.5 ? 'line-through' : 'none', textDecorationColor: color.muted }}>
          <BoxText title={title} sub={sub} size={30} />
        </div>
      </Box>
    </div>
  );
};

export const S08: React.FC<SceneProps> = ({ dur }) => {
  const frame = useCurrentFrame();
  const cascade = at(dur, 0.22);
  const right = at(dur, 0.55);
  const nulling = at(dur, 0.8);
  const teacherValue = frame >= nulling ? 'null' : 'Sarah Mitchell';
  const valueFlash = progress(frame, nulling, 10);
  return (
    <Fill>
      <Header kicker="Delete ചെയ്താൽ" title="What a delete takes with it" />
      <Reveal at={0} style={{ position: 'absolute', left: 140, top: 300 }}>
        <Label size={28} tone="text" weight={600}>
          Delete a student
        </Label>
      </Reveal>
      <Fading x={140} y={360} w={360} h={96} at={4} gone={cascade} title="Student" sub="Aisha Khan" />
      <Fading x={140} y={496} w={360} h={96} at={10} gone={cascade + 6} title="Enrollment" sub="3 rows" />
      <Fading x={140} y={632} w={340} h={96} at={14} gone={cascade + 12} title="Attendance" sub="63 rows" />
      <Fading x={520} y={632} w={340} h={96} at={16} gone={cascade + 14} title="Grade" sub="9 rows" />
      <Wire points={[[320, 456], [320, 496]]} at={10} arrow={false} />
      <Wire points={[[320, 592], [320, 632]]} at={14} arrow={false} />
      <Wire points={[[320, 612], [690, 612], [690, 632]]} at={16} arrow={false} />
      <Reveal at={cascade + 16} style={{ position: 'absolute', left: 140, top: 770 }}>
        <div style={{ fontFamily: font.mono, fontSize: 26, color: color.accent }}>onDelete: Cascade</div>
      </Reveal>

      <div style={{ position: 'absolute', left: 959, top: 300, width: 1.5, height: 520, background: color.line }} />

      <Reveal at={right} style={{ position: 'absolute', left: 1060, top: 300 }}>
        <Label size={28} tone="text" weight={600}>
          Delete a teacher
        </Label>
      </Reveal>
      <Fading x={1060} y={360} w={380} h={96} at={right + 4} gone={at(dur, 0.7)} title="Teacher" sub="Sarah Mitchell" />
      <Box x={1060} y={520} w={720} h={190} at={right + 10} tone={frame >= nulling ? 'accent' : 'default'} style={{ justifyContent: 'flex-start', paddingTop: 26 }}>
        <div style={{ fontFamily: font.sans, fontSize: 32, fontWeight: 600, color: color.text }}>CS101 · Introduction to Programming</div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 34 }}>
          <span style={{ fontFamily: font.mono, fontSize: 26, color: color.muted }}>teacherId</span>
          <span style={{ fontFamily: font.mono, fontSize: 26, color: frame >= nulling ? color.accent : color.text, opacity: frame >= nulling ? valueFlash : 1 }}>{teacherValue}</span>
        </div>
      </Box>
      <Reveal at={nulling + 8} style={{ position: 'absolute', left: 1060, top: 770 }}>
        <div style={{ fontFamily: font.mono, fontSize: 26, color: color.accent }}>onDelete: SetNull</div>
      </Reveal>
    </Fill>
  );
};

// 9. Seed data
const Stat: React.FC<{ value: number; label: string; at: number; prefix?: string; sub?: string }> = ({ value, label, at: start, prefix, sub }) => (
  <Reveal at={start} y={10}>
    <div style={{ fontFamily: font.sans, fontSize: 104, fontWeight: 650, color: color.text, letterSpacing: '-0.03em', lineHeight: 1 }}>
      <Counter value={value} at={start} prefix={prefix} />
    </div>
    <div style={{ fontFamily: font.sans, fontSize: 28, color: color.muted, marginTop: 14 }}>{label}</div>
    {sub ? <div style={{ fontFamily: font.sans, fontSize: 22, color: color.faint, marginTop: 6 }}>{sub}</div> : null}
  </Reveal>
);

export const S09: React.FC<SceneProps> = ({ dur }) => {
  const top = [
    { v: 6, l: 'teachers', t: 0.04 },
    { v: 40, l: 'students', t: 0.12 },
    { v: 8, l: 'courses', t: 0.2 },
    { v: 141, l: 'enrollments', t: 0.3 },
  ];
  return (
    <Fill>
      <Header kicker="Seed data-യിൽ" title="npm run db:seed" />
      <Box x={140} y={300} w={1640} h={230} at={0} style={{ padding: 0 }}>
        <div style={{ display: 'flex', height: '100%' }}>
          {top.map((s, i) => (
            <div key={s.l} style={{ flex: 1, padding: '40px 44px', borderLeft: i === 0 ? 'none' : `1.5px solid ${color.line}` }}>
              <Stat value={s.v} label={s.l} at={at(dur, s.t)} />
            </div>
          ))}
        </div>
      </Box>
      <Box x={140} y={560} w={1640} h={250} at={at(dur, 0.5)} style={{ padding: 0 }}>
        <div style={{ display: 'flex', height: '100%' }}>
          <div style={{ flex: 1, padding: '40px 44px' }}>
            <Stat value={423} label="grades" sub="3 assessments × 141 enrollments" at={at(dur, 0.56)} />
          </div>
          <div style={{ flex: 1, padding: '40px 44px', borderLeft: `1.5px solid ${color.line}` }}>
            <Stat value={3000} prefix="≈" label="attendance records" sub="weekdays in the last 30 days (2,961 today)" at={at(dur, 0.7)} />
          </div>
        </div>
      </Box>
      <Reveal at={at(dur, 0.86)} style={{ position: 'absolute', left: 140, top: 850 }}>
        <Label size={26}>
          Plus 1 admin. Demo logins: <span style={{ color: color.text, fontFamily: font.mono }}>admin@ems.dev · teacher@ems.dev · student@ems.dev</span>
        </Label>
      </Reveal>
    </Fill>
  );
};
