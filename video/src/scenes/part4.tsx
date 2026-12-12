// Scenes 27-32: frontend structure, Axios, protected routes, testing, recap.
import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { color, font, PAD_X } from '../theme';
import { at, Box, BoxText, Code, Counter, Fill, Header, Label, progress, Reveal, type SceneProps, Wire } from '../components';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

// 27. Feature folders + TanStack Query
const FEATURES = ['auth', 'dashboard', 'students', 'teachers', 'courses', 'attendance', 'grades', 'student-portal'];
const STUDENT_FILES = ['api.ts', 'StudentsPage.tsx', 'StudentFormDialog.tsx', 'StudentDetailsDialog.tsx', 'schema.ts'];

export const S27: React.FC<SceneProps> = ({ dur }) => {
  const frame = useCurrentFrame();
  const query = at(dur, 0.5);
  const mutate = at(dur, 0.68);
  const refresh = at(dur, 0.84);
  const rows: Array<{ text: string; indent: boolean; hot?: boolean }> = [];
  for (const f of FEATURES) {
    rows.push({ text: `${f}/`, indent: false, hot: f === 'students' });
    if (f === 'students') for (const file of STUDENT_FILES) rows.push({ text: file, indent: true, hot: file === 'api.ts' });
  }
  const dip = interpolate(frame, [refresh, refresh + 5, refresh + 12], [1, 0.25, 1], clamp);
  return (
    <Fill>
      <Header kicker="ഓരോ feature-നും ഒരു folder" title="Frontend: one folder per feature" />
      <Reveal at={0} style={{ position: 'absolute', left: PAD_X, top: 300 }}>
        <Label size={24} mono>
          client/src/features/
        </Label>
      </Reveal>
      {rows.map((r, i) => (
        <Reveal key={r.text} at={4 + i * 2} y={6} style={{ position: 'absolute', left: PAD_X + (r.indent ? 44 : 16), top: 344 + i * 44 }}>
          <span style={{ fontFamily: font.mono, fontSize: 24, color: r.hot ? color.accent : r.indent ? color.text : color.muted }}>{r.text}</span>
        </Reveal>
      ))}
      <Box x={860} y={320} w={920} h={116} at={query} style={{ justifyContent: 'center' }}>
        <div style={{ fontFamily: font.mono, fontSize: 28, color: color.text }}>
          useQuery(<span style={{ color: color.accent }}>['students', params]</span>)
        </div>
        <div style={{ fontFamily: font.sans, fontSize: 22, color: color.muted, marginTop: 8 }}>Caching, loading and error state come for free</div>
      </Box>
      <Box x={860} y={466} w={920} h={116} at={mutate} style={{ justifyContent: 'center' }}>
        <div style={{ fontFamily: font.mono, fontSize: 28, color: color.text }}>
          onSuccess: invalidateQueries(<span style={{ color: color.accent }}>['students']</span>)
        </div>
        <div style={{ fontFamily: font.sans, fontSize: 22, color: color.muted, marginTop: 8 }}>After a save, every students query refetches</div>
      </Box>
      <Box x={860} y={612} w={920} h={250} at={mutate + 10} style={{ justifyContent: 'flex-start', padding: '20px 28px' }}>
        <div style={{ opacity: dip }}>
          {CS_ROWS.map((r) => (
            <div key={r[0]} style={{ display: 'flex', justifyContent: 'space-between', height: 52, alignItems: 'center', borderBottom: `1px solid ${color.line}` }}>
              <span style={{ fontFamily: font.sans, fontSize: 24, color: color.text }}>{r[0]}</span>
              <span style={{ fontFamily: font.mono, fontSize: 20, color: color.faint }}>{r[1]}</span>
            </div>
          ))}
        </div>
      </Box>
      <Reveal at={refresh + 4} y={14} style={{ position: 'absolute', left: 1330, top: 890 }}>
        <div style={{ padding: '14px 22px', border: `1.5px solid ${color.lineStrong}`, borderRadius: 10, background: color.surfaceRaised, fontFamily: font.sans, fontSize: 22, color: color.text }}>
          Saved changes to Aisha Khan
        </div>
      </Reveal>
    </Fill>
  );
};

const CS_ROWS: Array<[string, string]> = [
  ['Aisha Khan', 'EMS-001'],
  ['Arjun Nguyen', 'EMS-027'],
  ['Connor Garcia', 'EMS-029'],
  ['Daniel Kim', 'EMS-004'],
];

// 28. One Axios instance, token in memory
const PAGES = ['StudentsPage', 'AttendancePage', 'GradebookPage', 'MyCoursesPage'];

export const S28: React.FC<SceneProps> = ({ dur }) => {
  const frame = useCurrentFrame();
  const mem = at(dur, 0.55);
  const ls = at(dur, 0.75);
  const strike = progress(frame, ls + 10, 12);
  return (
    <Fill>
      <Header kicker="ഒരൊറ്റ Axios instance" title="Every call goes through lib/api.ts" />
      {PAGES.map((p, i) => (
        <React.Fragment key={p}>
          <Box x={140} y={310 + i * 96} w={400} h={76} at={at(dur, 0.02 + i * 0.04)} style={{ padding: '0 24px' }}>
            <span style={{ fontFamily: font.mono, fontSize: 24, color: color.text }}>{p}</span>
          </Box>
          <Wire points={[[540, 348 + i * 96], [640, 348 + i * 96], [640, 494], [740, 494]]} at={at(dur, 0.18 + i * 0.03)} arrow={i === 0} />
        </React.Fragment>
      ))}
      <Box x={740} y={404} w={560} h={180} at={at(dur, 0.16)} tone="accent" style={{ justifyContent: 'center', whiteSpace: 'nowrap' }}>
        <div style={{ fontFamily: font.mono, fontSize: 30, color: color.accent }}>lib/api.ts</div>
        <div style={{ fontFamily: font.mono, fontSize: 21, color: color.muted, marginTop: 10 }}>axios.create({'{ withCredentials: true }'})</div>
        <div style={{ fontFamily: font.sans, fontSize: 21, color: color.muted, marginTop: 6 }}>adds Authorization: Bearer …</div>
      </Box>
      <Wire points={[[1300, 494], [1400, 494]]} at={at(dur, 0.3)} />
      <Box x={1400} y={444} w={380} h={100} at={at(dur, 0.32)} style={{ alignItems: 'center' }}>
        <BoxText title="Express API" size={30} align="center" />
      </Box>
      <Box x={740} y={680} w={520} h={140} at={mem} tone="accent" style={{ justifyContent: 'center' }}>
        <div style={{ fontFamily: font.mono, fontSize: 26, color: color.text }}>let accessToken</div>
        <div style={{ fontFamily: font.sans, fontSize: 22, color: color.muted, marginTop: 8 }}>In memory. Gone on reload, refreshed from the cookie.</div>
      </Box>
      <Box x={1300} y={680} w={480} h={140} at={ls} dashed tone="muted" style={{ justifyContent: 'center' }}>
        <div style={{ position: 'relative', display: 'inline-block', alignSelf: 'flex-start' }}>
          <span style={{ fontFamily: font.mono, fontSize: 26, color: color.muted }}>localStorage</span>
          <div style={{ position: 'absolute', left: 0, top: '52%', height: 2.5, width: `${strike * 100}%`, background: color.danger }} />
        </div>
        <div style={{ fontFamily: font.sans, fontSize: 22, color: color.faint, marginTop: 8 }}>Not used for tokens</div>
      </Box>
    </Fill>
  );
};

// 29. ProtectedRoute, but the server decides
export const S29: React.FC<SceneProps> = ({ dur }) => {
  const frame = useCurrentFrame();
  const typed = '/admin/students';
  const typeStart = 6;
  const chars = Math.round(interpolate(frame, [typeStart, typeStart + 30], [0, typed.length], clamp));
  const redirect = at(dur, 0.38);
  const redirected = frame >= redirect;
  const flash = progress(frame, redirect, 10);
  const server = at(dur, 0.66);
  return (
    <Fill>
      <Header kicker="തെറ്റായ role ആണെങ്കിൽ" title="Wrong role? Back to your own home" />
      <Box x={140} y={300} w={1000} h={84} at={0} tone={redirected ? 'accent' : 'default'} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-start', gap: 6 }}>
        <span style={{ fontFamily: font.mono, fontSize: 28, color: color.faint }}>localhost:5173</span>
        <span style={{ fontFamily: font.mono, fontSize: 28, color: redirected ? color.accent : color.text, opacity: redirected ? flash : 1 }}>
          {redirected ? '/student' : typed.slice(0, chars)}
        </span>
      </Box>
      <Reveal at={4} style={{ position: 'absolute', left: 1180, top: 324 }}>
        <Label size={26}>Logged in as a student</Label>
      </Reveal>
      <Code
        x={140}
        y={430}
        w={1000}
        at={at(dur, 0.1)}
        size={23}
        title="App.tsx"
        lines={[
          [['<ProtectedRoute role=', 'text'], ['"ADMIN"', 'accent'], ['>    ', 'text'], ['/admin, /admin/students …', 'muted']],
          [['<ProtectedRoute role=', 'text'], ['"TEACHER"', 'accent'], ['>  ', 'text'], ['/teacher, attendance, grades', 'muted']],
          [['<ProtectedRoute role=', 'text'], ['"STUDENT"', 'accent'], ['>  ', 'text'], ['/student, attendance, grades', 'muted']],
          '',
          [['// wrong role → <Navigate to={HOME_BY_ROLE[user.role]} />', 'muted']],
        ]}
      />
      <Box x={1220} y={430} w={560} h={284} at={server} tone="accent" style={{ justifyContent: 'flex-start', paddingTop: 32 }}>
        <div style={{ fontFamily: font.sans, fontSize: 32, fontWeight: 600, color: color.text }}>The server still checks</div>
        {['authenticate', 'requireRole', 'ownership in services'].map((t, i) => (
          <Reveal key={t} at={server + 12 + i * 6} y={8}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginTop: 22 }}>
              <span style={{ width: 10, height: 10, borderRadius: 2, background: color.accent }} />
              <span style={{ fontFamily: font.mono, fontSize: 26, color: color.text }}>{t}</span>
            </div>
          </Reveal>
        ))}
      </Box>
      <Reveal at={server + 30} style={{ position: 'absolute', left: 140, top: 820 }}>
        <Label size={26}>The redirect is only for comfort. Hiding a page is not security.</Label>
      </Reveal>
    </Fill>
  );
};

// 30. API tests
export const S30: React.FC<SceneProps> = ({ dur }) => (
  <Fill>
    <Header kicker="Testing, ആദ്യത്തെ level" title="32 API integration tests" />
    <Code
      x={140}
      y={300}
      w={1060}
      at={0}
      size={25}
      title="server · npm test"
      lineAt={[at(dur, 0.04), at(dur, 0.12), at(dur, 0.24), at(dur, 0.3), at(dur, 0.4)]}
      lines={[
        [['$ ', 'muted'], 'npm test'],
        [['> migrate deploy + seed on ems_test', 'muted']],
        [['PASS', 'accent'], '  tests/auth.test.ts', ['      11 tests', 'muted']],
        [['PASS', 'accent'], '  tests/courses.test.ts', ['   21 tests', 'muted']],
        [['Tests:  ', 'text'], ['32 passed', 'accent'], ', 32 total'],
      ]}
    />
    <Reveal at={at(dur, 0.4)} style={{ position: 'absolute', left: 1300, top: 300 }}>
      <div style={{ fontFamily: font.sans, fontSize: 220, fontWeight: 700, color: color.text, letterSpacing: '-0.05em', lineHeight: 1 }}>
        <Counter value={32} at={at(dur, 0.4)} len={24} />
      </div>
      <div style={{ fontFamily: font.sans, fontSize: 30, color: color.muted, marginTop: 8 }}>Jest + Supertest</div>
    </Reveal>
    <Box x={140} y={720} w={1640} h={130} at={at(dur, 0.6)} tone="accent" style={{ flexDirection: 'row', alignItems: 'center', gap: 30 }}>
      <span style={{ fontFamily: font.mono, fontSize: 30, color: color.accent }}>ems_test</span>
      <span style={{ fontFamily: font.sans, fontSize: 28, color: color.text }}>A separate database. Tests never touch the dev data.</span>
    </Box>
  </Fill>
);

// 31. Playwright + smoke
const STEPS = [
  'Log in as teacher@ems.dev',
  'Open Introduction to Programming, take attendance',
  'Pick 15 Jan 2026, mark everyone present',
  'Set Aisha Khan to Absent, save',
  'Reload: Absent comes back from the API',
  'Change to Late, save again: updated, not duplicated',
];

export const S31: React.FC<SceneProps> = ({ dur }) => {
  const frame = useCurrentFrame();
  return (
    <Fill>
      <Header kicker="Real browser-ൽ test" title="16 end-to-end tests in real Chrome" />
      <Box x={140} y={300} w={940} h={560} at={0} style={{ justifyContent: 'flex-start', padding: 0 }}>
        <div style={{ height: 56, display: 'flex', alignItems: 'center', padding: '0 26px', borderBottom: `1px solid ${color.line}`, fontFamily: font.mono, fontSize: 20, color: color.muted }}>
          teacher-student.spec.ts · Chrome
        </div>
        <div style={{ padding: '18px 26px' }}>
          {STEPS.map((s, i) => {
            const t = at(dur, 0.06 + i * 0.08);
            const p = progress(frame, t, 10);
            return (
              <div key={s} style={{ display: 'flex', alignItems: 'center', gap: 18, height: 76, opacity: 0.25 + 0.75 * p }}>
                <span
                  style={{
                    width: 26,
                    height: 26,
                    borderRadius: 6,
                    border: `2px solid ${p > 0.5 ? color.accent : color.lineStrong}`,
                    background: p > 0.5 ? color.accent : 'transparent',
                    flex: 'none',
                  }}
                />
                <span style={{ fontFamily: font.sans, fontSize: 27, color: color.text }}>{s}</span>
              </div>
            );
          })}
        </div>
      </Box>
      <Reveal at={at(dur, 0.5)} style={{ position: 'absolute', left: 1180, top: 300 }}>
        <div style={{ fontFamily: font.sans, fontSize: 140, fontWeight: 700, color: color.text, letterSpacing: '-0.04em', lineHeight: 1 }}>
          <Counter value={16} at={at(dur, 0.5)} len={20} />
          <span style={{ color: color.faint, fontWeight: 500 }}> / 16</span>
        </div>
        <div style={{ fontFamily: font.sans, fontSize: 26, color: color.muted, marginTop: 10 }}>Playwright · auth 6, admin 4, teacher-student 6</div>
      </Reveal>
      <Reveal at={at(dur, 0.7)} style={{ position: 'absolute', left: 1180, top: 600 }}>
        <div style={{ fontFamily: font.sans, fontSize: 140, fontWeight: 700, color: color.text, letterSpacing: '-0.04em', lineHeight: 1 }}>
          <Counter value={35} at={at(dur, 0.7)} len={20} />
          <span style={{ color: color.faint, fontWeight: 500 }}> / 35</span>
        </div>
        <div style={{ fontFamily: font.sans, fontSize: 26, color: color.muted, marginTop: 10 }}>npm run smoke · against the running server</div>
      </Reveal>
    </Fill>
  );
};

// 32. Recap, then the title card
const RECAP = [
  '7 tables, Enrollment at the centre',
  'routes → controller → service → Prisma',
  '15-minute JWT, 7-day refresh cookie, roles and ownership',
  'Attendance and grades saved with upsert',
  '32 API tests · 16 E2E tests · 35 smoke checks',
];

export const S32: React.FC<SceneProps> = ({ dur }) => {
  const frame = useCurrentFrame();
  const out = at(dur, 0.86);
  const listOpacity = interpolate(frame, [out, out + 12], [1, 0], clamp);
  const title = progress(frame, out + 10, 20);
  return (
    <Fill>
      <div style={{ opacity: listOpacity }}>
        <Header kicker="ചുരുക്കത്തിൽ" title="Five things to remember" />
        {RECAP.map((r, i) => (
          <Reveal key={r} at={at(dur, 0.04 + i * 0.09)} x={-20} y={0} style={{ position: 'absolute', left: 140, top: 310 + i * 112, display: 'flex', alignItems: 'baseline', gap: 34 }}>
            <span style={{ fontFamily: font.sans, fontSize: 40, fontWeight: 600, color: color.accent, width: 40, fontVariantNumeric: 'tabular-nums' }}>{i + 1}</span>
            <span style={{ fontFamily: font.sans, fontSize: 48, fontWeight: 550, color: color.text, letterSpacing: '-0.015em' }}>{r}</span>
          </Reveal>
        ))}
      </div>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', opacity: title, transform: `translateY(${(1 - title) * 16}px)` }}>
        <div style={{ fontFamily: font.sans, fontSize: 200, fontWeight: 700, color: color.text, letterSpacing: '-0.05em', lineHeight: 1 }}>EMS</div>
        <div style={{ fontFamily: font.sans, fontSize: 44, color: color.muted, marginTop: 18 }}>Education Management System</div>
        <div style={{ width: 80, height: 3, background: color.accent, marginTop: 36 }} />
      </div>
    </Fill>
  );
};
