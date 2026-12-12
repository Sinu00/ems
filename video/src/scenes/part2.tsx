// Scenes 10-19: API layering, request pipeline, errors, endpoints, auth and roles.
import React from 'react';
import { Easing, interpolate, useCurrentFrame } from 'remotion';
import { color, font, PAD_X } from '../theme';
import { Abs, at, Box, BoxText, Chip, Code, Counter, Fill, Header, Label, Packet, pointAlong, progress, Reveal, type SceneProps, Wire } from '../components';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

// 10. Four files per module
const MODULES = ['auth', 'dashboard', 'students', 'teachers', 'courses', 'enrollments', 'attendance', 'grades'];
const FILES = [
  { file: 'routes.ts', what: 'URL, middleware, which controller', t: 0.12 },
  { file: 'controller.ts', what: 'Reads the request, sends the response', t: 0.2 },
  { file: 'service.ts', what: 'Business rules and Prisma calls', t: 0.28 },
  { file: 'schema.ts', what: 'Zod: what a valid request looks like', t: 0.36 },
];

export const S10: React.FC<SceneProps> = ({ dur }) => {
  const frame = useCurrentFrame();
  const same = at(dur, 0.62);
  const rowH = 46;
  const rows: Array<{ text: string; indent: boolean; module?: string }> = [];
  for (const m of MODULES) {
    rows.push({ text: `${m}/`, indent: false, module: m });
    if (m === 'attendance') for (const f of FILES) rows.push({ text: `attendance.${f.file}`, indent: true });
  }
  return (
    <Fill>
      <Header kicker="ഓരോ module-നും 4 files" title="Every module, the same four files" />
      <Reveal at={0} style={{ position: 'absolute', left: PAD_X, top: 300 }}>
        <Label size={24} mono>
          server/src/modules/
        </Label>
      </Reveal>
      {rows.map((r, i) => {
        const p = progress(frame, 4 + i * 2, 10);
        const isAttendanceFile = r.indent;
        const marker = r.module ? progress(frame, same + MODULES.indexOf(r.module) * 2, 10) : 0;
        return (
          <div
            key={r.text}
            style={{
              position: 'absolute',
              left: PAD_X + (r.indent ? 44 : 16),
              top: 344 + i * rowH,
              width: 600,
              height: rowH,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              opacity: p,
            }}
          >
            <span style={{ fontFamily: font.mono, fontSize: 25, color: isAttendanceFile ? color.accent : r.module === 'attendance' ? color.text : color.muted }}>
              {r.text}
            </span>
            {r.module ? (
              <span style={{ fontFamily: font.sans, fontSize: 20, color: color.faint, opacity: marker }}>
                {r.module === 'dashboard' ? '3 files, read-only' : '4 files'}
              </span>
            ) : null}
          </div>
        );
      })}
      {FILES.map((f, i) => (
        <Box key={f.file} x={860} y={330 + i * 134} w={920} h={112} at={at(dur, f.t)} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-start', gap: 36 }}>
          <span style={{ fontFamily: font.mono, fontSize: 30, color: color.accent, width: 250 }}>{f.file}</span>
          <span style={{ fontFamily: font.sans, fontSize: 28, color: color.text }}>{f.what}</span>
        </Box>
      ))}
    </Fill>
  );
};

// 11. What each layer does
const LAYERS = [
  { name: 'Routes', file: 'attendance.routes.ts', note: '', t: 0 },
  { name: 'Controller', file: 'attendance.controller.ts', note: 'Knows HTTP. No business logic.', t: 0.04 },
  { name: 'Service', file: 'attendance.service.ts', note: 'Business rules live here.', t: 0.42 },
  { name: 'Prisma', file: 'lib/prisma.ts', note: 'Typed queries to the database.', t: 0.66 },
  { name: 'PostgreSQL', file: '', note: '', t: 0.02 },
];

export const S11: React.FC<SceneProps> = ({ dur }) => {
  const frame = useCurrentFrame();
  const rail: Array<[number, number]> = [
    [1110, 316],
    [1110, 828],
  ];
  return (
    <Fill>
      <Header kicker="ഓരോ layer-ന്റെയും ജോലി" title="Controller, service, Prisma" />
      {LAYERS.map((l, i) => {
        const start = at(dur, l.t);
        const key = l.note !== '';
        const active = key && frame >= start;
        return (
          <React.Fragment key={l.name}>
            <Box x={340} y={300 + i * 116} w={820} h={92} at={start} tone={active ? 'accent' : key ? 'default' : 'muted'} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontFamily: font.sans, fontSize: 34, fontWeight: 600, color: key ? color.text : color.muted }}>{l.name}</span>
              <span style={{ fontFamily: font.mono, fontSize: 21, color: color.faint, marginRight: 60 }}>{l.file}</span>
            </Box>
            {l.note ? (
              <Reveal at={start + 10} x={-12} y={0} style={{ position: 'absolute', left: 1200, top: 300 + i * 116 + 28 }}>
                <Label size={28} tone="text">
                  {l.note}
                </Label>
              </Reveal>
            ) : null}
          </React.Fragment>
        );
      })}
      <Packet points={rail} from={at(dur, 0.3)} to={at(dur, 0.8)} />
      <Packet points={[...rail].reverse()} from={at(dur, 0.82)} to={at(dur, 0.98)} tone="text" />
    </Fill>
  );
};

// 12. The request pipeline
const ROW1 = ['helmet', 'cors', 'express.json', 'cookieParser', 'pino-http'];
const ROW2 = ['authenticate', 'requireRole', 'validate', 'controller'];

export const S12: React.FC<SceneProps> = ({ dur }) => {
  const frame = useCurrentFrame();
  const r1 = ROW1.map((name, i) => ({ name, x: 140 + i * 342, y: 380, w: 270, t: at(dur, 0.06 + i * 0.075) }));
  const r2 = ROW2.map((name, i) => ({ name, x: 140 + i * 433, y: 650, w: 340, t: at(dur, 0.56 + i * 0.1) }));
  const stages = [...r1, ...r2];
  const ROW1_Y = r1[0].y + 48; // arrow line = vertical centre of row 1 boxes (428)
  const ROW2_Y = r2[0].y + 48; // (698)
  type P = [number, number];
  // wires[i] is the arrow from stages[i] to stages[i + 1]. The dot travels along exactly these paths.
  const wires: Array<{ points: P[]; len: number }> = [
    ...r1.slice(0, -1).map((s, i) => ({ points: [[s.x + s.w, ROW1_Y], [r1[i + 1].x, ROW1_Y]] as P[], len: 8 })),
    {
      points: [
        [r1[4].x + r1[4].w / 2, r1[4].y + 96],
        [r1[4].x + r1[4].w / 2, 564],
        [r2[0].x + r2[0].w / 2, 564],
        [r2[0].x + r2[0].w / 2, r2[0].y],
      ] as P[],
      len: 16,
    },
    ...r2.slice(0, -1).map((s, i) => ({ points: [[s.x + s.w, ROW2_Y], [r2[i + 1].x, ROW2_Y]] as P[], len: 8 })),
  ];
  // Each arrow draws as soon as the stage before it lights up; the next box draws with it.
  // The dot then runs along the arrow and reaches the next box exactly when that box lights up.
  // Between arrows it is "inside" a box, so it is not drawn.
  let dot: P | null = null;
  wires.forEach((w, i) => {
    const start = stages[i].t + w.len;
    const end = stages[i + 1].t;
    if (frame >= start && frame <= end) {
      dot = pointAlong(w.points, interpolate(frame, [start, end], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) }));
    }
  });
  const shownDot = dot as P | null;
  return (
    <Fill>
      <Header kicker="ഒരു request-ന്റെ യാത്ര" title="What a request passes through" />
      <Reveal at={0} style={{ position: 'absolute', left: 140, top: 330 }}>
        <Label size={24}>app.ts · every request</Label>
      </Reveal>
      <Reveal at={r1[4].t} style={{ position: 'absolute', left: 360, top: 598 }}>
        <Label size={24}>route · per endpoint</Label>
      </Reveal>
      {stages.map((s, i) => (
        <Box
          key={s.name}
          x={s.x}
          y={s.y}
          w={s.w}
          h={96}
          at={i === 0 ? s.t - 10 : stages[i - 1].t}
          tone={frame >= s.t ? 'accent' : 'default'}
          style={{ alignItems: 'center', padding: 0 }}
        >
          <span style={{ fontFamily: font.mono, fontSize: 26, color: frame >= s.t ? color.text : color.muted }}>{s.name}</span>
        </Box>
      ))}
      {wires.map((w, i) => (
        <Wire key={i} points={w.points} at={stages[i].t} len={w.len} />
      ))}
      {shownDot ? (
        <div style={{ position: 'absolute', left: shownDot[0] - 10, top: shownDot[1] - 10, width: 20, height: 20, borderRadius: 20, background: color.accent }} />
      ) : null}
      <Reveal at={at(dur, 0.9)} style={{ position: 'absolute', left: 140, top: 830 }}>
        <Label size={26}>Any step can stop the request. Only a clean request reaches the controller.</Label>
      </Reveal>
    </Fill>
  );
};

// 13. One errorHandler
const SOURCES = [
  { from: 'validate', code: '400' },
  { from: 'authenticate', code: '401' },
  { from: 'requireRole · service', code: '403' },
  { from: 'service', code: '404 · 409' },
];

export const S13: React.FC<SceneProps> = ({ dur }) => (
  <Fill>
    <Header kicker="ഒരൊറ്റ errorHandler" title="Every error leaves the same way" />
    {SOURCES.map((s, i) => {
      const y = 320 + i * 120;
      const start = at(dur, 0.04 + i * 0.07);
      return (
        <React.Fragment key={s.from}>
          <Box x={140} y={y} w={480} h={88} at={start} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontFamily: font.mono, fontSize: 24, color: color.text }}>{s.from}</span>
            <span style={{ fontFamily: font.mono, fontSize: 24, color: color.danger }}>{s.code}</span>
          </Box>
          <Wire points={[[620, y + 44], [690, y + 44], [690, 560], [760, 560]]} at={start + 10} arrow={i === 0} />
        </React.Fragment>
      );
    })}
    <Box x={760} y={490} w={340} h={140} at={at(dur, 0.32)} tone="accent" style={{ alignItems: 'center' }}>
      <BoxText title="errorHandler" mono size={30} tone="accent" align="center" />
    </Box>
    <Wire points={[[1100, 560], [1180, 560]]} at={at(dur, 0.45)} />
    <Code
      x={1180}
      y={330}
      w={600}
      at={at(dur, 0.5)}
      step={3}
      size={24}
      title="error response"
      lines={[
        '{',
        ['  "error": {'],
        ['    "code": ', ['"VALIDATION_ERROR"', 'accent'], ','],
        ['    "message": ', ['"Invalid request"', 'string'], ','],
        ['    "details": ', ['[ … ]', 'muted']],
        '  }',
        '}',
      ]}
    />
    <Reveal at={at(dur, 0.78)} style={{ position: 'absolute', left: 1180, top: 790 }}>
      <Label size={24}>Success is always</Label>
      <div style={{ fontFamily: font.mono, fontSize: 26, color: color.text, marginTop: 10 }}>{'{ "data": …, "meta": … }'}</div>
    </Reveal>
  </Fill>
);

// 14. 31 endpoints
const TAGS = [
  { tag: 'Auth', n: 4 },
  { tag: 'Dashboard', n: 1 },
  { tag: 'Students', n: 8 },
  { tag: 'Teachers', n: 6 },
  { tag: 'Courses', n: 6 },
  { tag: 'Enrollments', n: 2 },
  { tag: 'Attendance', n: 2 },
  { tag: 'Grades', n: 2 },
];

export const S14: React.FC<SceneProps> = ({ dur }) => {
  const frame = useCurrentFrame();
  return (
    <Fill>
      <Header kicker="ആകെ 31 endpoints" title="31 endpoints under /api" />
      <Abs x={140} y={300}>
        <div style={{ fontFamily: font.sans, fontSize: 280, fontWeight: 700, color: color.text, letterSpacing: '-0.05em', lineHeight: 1 }}>
          <Counter value={31} at={4} len={36} />
        </div>
        <Reveal at={20}>
          <div style={{ fontFamily: font.mono, fontSize: 28, color: color.muted, marginTop: 8 }}>/api/…</div>
        </Reveal>
      </Abs>
      {TAGS.map((t, i) => {
        const start = at(dur, 0.12 + i * 0.05);
        const p = progress(frame, start, 16);
        return (
          <div key={t.tag} style={{ position: 'absolute', left: 760, top: 312 + i * 62, display: 'flex', alignItems: 'center', opacity: Math.min(1, p * 2) }}>
            <span style={{ width: 230, fontFamily: font.sans, fontSize: 28, color: color.text }}>{t.tag}</span>
            <div style={{ width: (t.n / 8) * 640 * p, height: 26, borderRadius: 4, background: color.accent }} />
            <span style={{ marginLeft: 16, fontFamily: font.sans, fontSize: 26, color: color.muted, fontVariantNumeric: 'tabular-nums' }}>{t.n}</span>
          </div>
        );
      })}
      <Reveal at={at(dur, 0.62)} style={{ position: 'absolute', left: 760, top: 830, display: 'flex', gap: 16 }}>
        <Chip tone="accent" mono>
          /api/docs · Swagger UI
        </Chip>
        <Chip mono>/api/health</Chip>
      </Reveal>
    </Fill>
  );
};

// 15. Login
export const S15: React.FC<SceneProps> = ({ dur }) => {
  const frame = useCurrentFrame();
  const tokenAt = at(dur, 0.55);
  const left = Math.max(0, 15 * 60 - Math.floor(Math.max(0, frame - tokenAt) / 30));
  const mm = String(Math.floor(left / 60)).padStart(2, '0');
  const ss = String(left % 60).padStart(2, '0');
  return (
    <Fill>
      <Header kicker="Login എങ്ങനെ" title="Login: bcrypt, then a 15-minute token" />
      <Code
        x={140}
        y={330}
        w={600}
        at={0}
        size={24}
        title="POST /api/auth/login"
        lines={['{', ['  "email": ', ['"teacher@ems.dev"', 'string'], ','], ['  "password": ', ['"••••••••"', 'string']], '}']}
      />
      <Wire points={[[740, 455], [820, 455]]} at={at(dur, 0.15)} />
      <Box x={820} y={380} w={380} h={150} at={at(dur, 0.17)} style={{ alignItems: 'center' }}>
        <BoxText title="bcrypt.compare" mono size={28} align="center" sub="password vs passwordHash" />
      </Box>
      <Wire points={[[1200, 455], [1280, 455]]} at={tokenAt - 6} tone="accent" />
      <Box x={1280} y={330} w={500} h={250} at={tokenAt} tone="accent" style={{ justifyContent: 'flex-start', paddingTop: 30 }}>
        <div style={{ fontFamily: font.mono, fontSize: 30, color: color.accent }}>accessToken</div>
        <div style={{ fontFamily: font.sans, fontSize: 22, color: color.muted, marginTop: 6 }}>JWT with sub and role</div>
        <div style={{ fontFamily: font.sans, fontSize: 84, fontWeight: 650, color: color.text, marginTop: 14, fontVariantNumeric: 'tabular-nums', letterSpacing: '-0.02em' }}>
          {mm}:{ss}
        </div>
      </Box>
      <Reveal at={at(dur, 0.78)} style={{ position: 'absolute', left: 140, top: 680 }}>
        <Label size={28}>
          Wrong email or wrong password: the same <span style={{ color: color.danger }}>401</span>, “Invalid email or password”.
        </Label>
        <div style={{ height: 14 }} />
        <Label size={28}>Nobody can probe which emails exist.</Label>
      </Reveal>
    </Fill>
  );
};

// 16. Refresh token in an httpOnly cookie
export const S16: React.FC<SceneProps> = ({ dur }) => {
  const t = (f: number) => at(dur, f);
  return (
    <Fill>
      <Header kicker="Refresh token cookie-ൽ" title="Refresh token: a 7-day httpOnly cookie" />
      <Code
        x={140}
        y={320}
        w={980}
        at={0}
        size={26}
        title="login response header"
        // Strictly top to bottom, in the order the narration says them: 7 days, then httpOnly.
        lineAt={[t(0.04), t(0.12), t(0.2), t(0.27), t(0.33)]}
        lines={[
          ['Set-Cookie: ', ['refreshToken', 'accent'], '=eyJhbGciOiJIUzI1NiIs…'],
          ['  Max-Age=604800', ['   7 days', 'muted']],
          ['  ', ['HttpOnly', 'accent']],
          '  SameSite=Lax',
          '  Path=/api/auth',
        ]}
      />
      <Code
        x={1200}
        y={320}
        w={580}
        at={t(0.58)}
        size={26}
        title="browser console"
        lineAt={[t(0.62), t(0.7)]}
        lines={[['> ', ['document.cookie', 'text']], [['""', 'danger'], ['   nothing', 'muted']]]}
      />
      <Reveal at={t(0.76)} style={{ position: 'absolute', left: 1200, top: 600, width: 580 }}>
        <Label size={28} tone="text">
          JavaScript cannot read it. The browser only sends it to /api/auth.
        </Label>
      </Reveal>
      <Reveal at={t(0.86)} style={{ position: 'absolute', left: 140, top: 760 }}>
        <Chip>Login is rate limited: 10 attempts per 15 minutes</Chip>
      </Reveal>
    </Fill>
  );
};

// 17. 401, refresh once, retry
const MSGS = [
  { text: 'GET /api/courses/:id', dir: 1, tone: 'text', t: 0.02 },
  { text: '401  Invalid or expired access token', dir: -1, tone: 'danger', t: 0.16 },
  { text: 'POST /api/auth/refresh   (cookie)', dir: 1, tone: 'text', t: 0.44 },
  { text: '200  { accessToken }', dir: -1, tone: 'accent', t: 0.56 },
  { text: 'GET /api/courses/:id   (retried)', dir: 1, tone: 'text', t: 0.7 },
  { text: '200  data', dir: -1, tone: 'accent', t: 0.82 },
] as const;

export const S17: React.FC<SceneProps> = ({ dur }) => {
  const L = 520;
  const R = 1400;
  return (
    <Fill>
      <Header kicker="Token expire ആയാൽ" title="Expired token: refresh once, retry" />
      <Box x={L - 180} y={290} w={360} h={70} at={0} style={{ alignItems: 'center', padding: 0 }}>
        <span style={{ fontFamily: font.sans, fontSize: 26, fontWeight: 600, color: color.text }}>Browser · Axios</span>
      </Box>
      <Box x={R - 180} y={290} w={360} h={70} at={2} style={{ alignItems: 'center', padding: 0 }}>
        <span style={{ fontFamily: font.sans, fontSize: 26, fontWeight: 600, color: color.text }}>API</span>
      </Box>
      <Wire points={[[L, 360], [L, 930]]} at={4} arrow={false} dashed />
      <Wire points={[[R, 360], [R, 930]]} at={4} arrow={false} dashed />
      {MSGS.map((m, i) => {
        const y = 430 + i * 88;
        const start = at(dur, m.t);
        const tone = m.tone === 'danger' ? 'danger' : m.tone === 'accent' ? 'accent' : 'default';
        return (
          <React.Fragment key={m.text}>
            <Wire points={m.dir === 1 ? [[L + 6, y], [R - 6, y]] : [[R - 6, y], [L + 6, y]]} at={start} tone={tone} len={14} />
            <Reveal at={start + 4} y={6} style={{ position: 'absolute', left: L, width: R - L, top: y - 44, textAlign: 'center' }}>
              <span style={{ fontFamily: font.mono, fontSize: 24, color: m.tone === 'danger' ? color.danger : m.tone === 'accent' ? color.accent : color.text }}>{m.text}</span>
            </Reveal>
          </React.Fragment>
        );
      })}
      <Reveal at={at(dur, 0.9)} style={{ position: 'absolute', left: 1460, top: 430, width: 320 }}>
        <Label size={24}>Several 401s at once share one refresh call.</Label>
      </Reveal>
    </Fill>
  );
};

// 18. authenticate + requireRole = [Authorize(Roles)]
export const S18: React.FC<SceneProps> = ({ dur }) => {
  const frame = useCurrentFrame();
  const ex = at(dur, 0.45);
  const cs = at(dur, 0.6);
  const slideL = (1 - progress(frame, ex, 18)) * -60;
  const slideR = (1 - progress(frame, cs, 18)) * 60;
  return (
    <Fill>
      <Header kicker="Role check" title="authenticate, then requireRole" />
      <Box x={140} y={300} w={1640} h={120} at={0} style={{ flexDirection: 'row', alignItems: 'center', gap: 40 }}>
        <span style={{ fontFamily: font.mono, fontSize: 30, color: color.accent }}>authenticate</span>
        <span style={{ fontFamily: font.sans, fontSize: 28, color: color.text }}>
          verifies the JWT, then sets <span style={{ fontFamily: font.mono }}>req.user = {'{ id, role }'}</span>
        </span>
      </Box>
      <div style={{ position: 'absolute', inset: 0, transform: `translateX(${slideL}px)` }}>
        <Code
          x={140}
          y={480}
          w={800}
          at={ex}
          size={26}
          title="Express"
          lines={[["router.get('/',"], '  authenticate,', [['  requireRole(', 'text'], ["'ADMIN'", 'accent'], '),'], '  controller.list)']}
        />
      </div>
      <div style={{ position: 'absolute', inset: 0, transform: `translateX(${slideR}px)` }}>
        <Code
          x={980}
          y={480}
          w={800}
          at={cs}
          size={26}
          title="ASP.NET Core"
          lines={[[['[Authorize(Roles = ', 'text'], ['"Admin"', 'accent'], ')]'], '[HttpGet]', 'public IActionResult List()', ['  ', ['{ … }', 'muted']]]}
        />
      </div>
      <Reveal at={at(dur, 0.82)} style={{ position: 'absolute', left: 140, top: 830 }}>
        <Label size={28}>
          Wrong role: <span style={{ color: color.danger }}>403</span>. No token: <span style={{ color: color.danger }}>401</span>.
        </Label>
      </Reveal>
    </Fill>
  );
};

// 19. Ownership check
export const S19: React.FC<SceneProps> = ({ dur }) => {
  const frame = useCurrentFrame();
  const req = at(dur, 0.38);
  const deny = at(dur, 0.72);
  const denied = frame >= deny;
  return (
    <Fill>
      <Header kicker="Role check മാത്രം പോരാ" title="Owning the course matters too" />
      <Box x={140} y={330} w={480} h={180} at={0}>
        <BoxText title="Sarah Mitchell" sub="TEACHER · teaches CS101, CS201" size={34} />
      </Box>
      <Box x={1300} y={330} w={480} h={180} at={req + 4}>
        <BoxText title="MATH110 · Calculus I" sub="Taught by David Okafor" size={34} />
      </Box>
      <Wire points={[[620, 420], [1300, 420]]} at={req} len={20} tone={denied ? 'danger' : 'default'} />
      <Reveal at={req + 6} style={{ position: 'absolute', left: 620, width: 680, top: 370, textAlign: 'center' }}>
        <span style={{ fontFamily: font.mono, fontSize: 22, color: color.muted }}>PUT /api/courses/:id/attendance</span>
      </Reveal>
      <Reveal at={at(dur, 0.12)} style={{ position: 'absolute', left: 140, top: 600 }}>
        <div style={{ fontFamily: font.sans, fontSize: 30, color: color.text }}>
          Role is TEACHER <span style={{ color: color.accent, marginLeft: 16 }}>passes</span>
        </div>
      </Reveal>
      <Reveal at={deny} style={{ position: 'absolute', left: 140, top: 660 }}>
        <div style={{ fontFamily: font.sans, fontSize: 30, color: color.text }}>
          Teaches this course <span style={{ color: color.danger, marginLeft: 16 }}>fails</span>
        </div>
      </Reveal>
      <Box x={1000} y={590} w={780} h={190} at={deny} tone="danger" style={{ justifyContent: 'center' }}>
        <div style={{ fontFamily: font.sans, fontSize: 64, fontWeight: 700, color: color.danger, letterSpacing: '-0.02em' }}>403 FORBIDDEN</div>
        <div style={{ fontFamily: font.mono, fontSize: 24, color: color.text, marginTop: 8 }}>You do not teach this course</div>
      </Box>
      <Reveal at={deny + 12} style={{ position: 'absolute', left: 140, top: 740 }}>
        <Label size={22} mono>
          courses.service.ts · assertTeachesCourse()
        </Label>
      </Reveal>
    </Fill>
  );
};
