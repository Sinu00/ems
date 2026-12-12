# EMS: ഈ system എങ്ങനെയാണ് build ചെയ്തിരിക്കുന്നത്

Remotion explainer script and scene plan (video not built yet). Voiceover in spoken Malayalam with technical terms in English. Target about 4 minutes. One segment = one scene = one audio file. Source of truth: video/script.json.

## 1

Narration:
ഇതാണ് EMS, ഒരു college-ന് വേണ്ടിയുള്ള Education Management System. ഇത് എങ്ങനെയാണ് build ചെയ്തത് എന്ന് simple ആയി നോക്കാം.

On screen: Title card: EMS · Education Management System. Behind it, the login screen (docs/screenshots/01-login.png).

Visual: Title types in letter by letter, then the login screenshot rises softly behind it.

## 2

Narration:
മൂന്ന് roles ആണ് ഉള്ളത്. Admin എല്ലാം manage ചെയ്യും, Teacher attendance-ഉം grades-ഉം enter ചെയ്യും, Student അത് കാണും.

On screen: Three columns: Admin (Dashboard / Students / Teachers / Courses), Teacher (My courses), Student (Overview / Attendance / Grades), each with its screenshot: 03-admin-students.png, 11-teacher-attendance.png, 13-student-overview.png.

Visual: Three sidebars slide in one after another, and each role's screenshot fans out beside it as the role is named.

## 3

Narration:
Backend Node-ഉം Express 5-ഉം TypeScript-ഉം ആണ്, database PostgreSQL ആണ്. Frontend React-ഉം Vite-ഉം shadcn/ui-ഉം വെച്ചാണ്.

On screen: Stack diagram: React SPA (client/) → Express API (server/) → PostgreSQL in Docker. Labels: TypeScript, Prisma, Zod, TanStack Query.

Visual: Three boxes draw left to right, with arrows growing between them.

## 4

Narration:
Database-ൽ ആകെ 7 tables ആണ്: User, Student, Teacher, Course, Enrollment, Attendance, Grade.

On screen: ER diagram with the seven tables from server/prisma/schema.prisma.

Visual: Each table box pops in as its name is spoken, then relation lines connect them.

## 5

Narration:
Login details User table-ൽ ആണ്: email, password hash, role. Student-ഉം Teacher-ഉം ആ User-ന്റെ profile tables മാത്രമാണ്.

On screen: User: id, email, passwordHash, name, role (ADMIN | TEACHER | STUDENT). One-to-one lines to Student (rollNumber, yearOfStudy) and Teacher (employeeId, department).

Visual: User box zooms in, then two thin lines extend to Student and Teacher.

## 6

Narration:
ഈ model-ന്റെ center Enrollment ആണ്, ഒരു student ഒരു course-ൽ ചേർന്നതിന്റെ record. Attendance-ഉം Grade-ഉം Enrollment-ലേക്കാണ് link ചെയ്യുന്നത്.

On screen: Enrollment (studentId, courseId) in the middle. Attendance (enrollmentId, date, status) and Grade (enrollmentId, assessment, score, maxScore) hang off it.

Visual: Enrollment moves to the centre and glows in the accent colour; Attendance and Grade attach below it.

## 7

Narration:
Duplicates തടയുന്നത് database-ലെ unique constraints ആണ്. ഒരു student ഒരു course-ൽ ഒരു തവണ മാത്രം, ഒരു ദിവസം ഒരു attendance മാത്രം.

On screen: @@unique([studentId, courseId]) on Enrollment, @@unique([enrollmentId, date]) on Attendance, @@unique([enrollmentId, assessment]) on Grade.

Visual: A second identical row tries to slide into the table and bounces off with a red flash.

## 8

Narration:
Student-നെ delete ചെയ്താൽ അവരുടെ records എല്ലാം cascade ആയി delete ആകും. Teacher-നെ delete ചെയ്താൽ course നിൽക്കും, teacherId null ആകും.

On screen: Left: Student deleted, Enrollment → Attendance → Grade rows fade out (onDelete: Cascade). Right: Teacher deleted, Course stays with teacherId = null (onDelete: SetNull).

Visual: Split screen: a chain of rows dissolving on the left, a course card losing only its teacher label on the right.

## 9

Narration:
Seed data-യിൽ 6 teachers, 40 students, 8 courses, 141 enrollments ഉണ്ട്. അതിന്റെ കൂടെ 423 grades-ഉം ഏകദേശം 3000 attendance records-ഉം ഉണ്ട്.

On screen: npm run db:seed. Counters: 1 admin · 6 teachers · 40 students · 8 courses · 141 enrollments · 423 grades · ~3,000 attendance records (weekdays in the last 30 days; 2,961 in the current dev DB).

Visual: Numbers count up from zero in a single divided stat strip.

## 10

Narration:
API-യിൽ ഓരോ module-നും 4 files ആണ്: routes, controller, service, schema. Students മുതൽ grades വരെ എല്ലാ module-ഉം ഇതേ pattern ആണ്.

On screen: server/src/modules/attendance/: attendance.routes.ts, attendance.controller.ts, attendance.service.ts, attendance.schema.ts. The other seven module folders beside it.

Visual: The folder tree expands, and the same four file names light up in every module folder.

## 11

Narration:
Controller request വായിച്ച് response അയക്കും, അത്ര മാത്രം. Business logic service-ൽ ആണ്, service Prisma വഴിയാണ് database-ലേക്ക് പോകുന്നത്.

On screen: Layers: Routes → Controller (knows HTTP) → Service (business rules) → Prisma (data access) → PostgreSQL.

Visual: Four stacked layers; a request dot travels down through them and a response dot travels back up.

## 12

Narration:
ഓരോ request-ഉം ആദ്യം helmet, cors, logging എന്നിവയിലൂടെ പോകും. പിന്നെ authenticate, requireRole, validate കഴിഞ്ഞാണ് controller-ൽ എത്തുന്നത്.

On screen: Pipeline from server/src/app.ts: helmet → cors → express.json → cookieParser → pino-http → router → authenticate → requireRole → validate → controller.

Visual: A request packet moves along a horizontal pipeline, each stage ticking green as it passes.

## 13

Narration:
എല്ലാ errors-ഉം ഒരൊറ്റ errorHandler ആണ് handle ചെയ്യുന്നത്. അതുകൊണ്ട് error response-ന്റെ shape എപ്പോഴും ഒന്നു തന്നെയാണ്.

On screen: Success: { data, meta }. Error: { error: { code: "VALIDATION_ERROR", message, details } }. Status codes 400 / 401 / 403 / 404 / 409 / 429.

Visual: Errors fall from different layers into a single funnel labelled errorHandler.

## 14

Narration:
ആകെ 31 endpoints ഉണ്ട്, എല്ലാം /api-ക്ക് കീഴിൽ ആണ്. Swagger docs /api/docs-ൽ തുറന്നു നോക്കാം.

On screen: Endpoints by tag: Auth 4, Dashboard 1, Students 8, Teachers 6, Courses 6, Enrollments 2, Attendance 2, Grades 2. Swagger UI at /api/docs.

Visual: Endpoint rows scroll past and group under their tags; the count settles on 31.

## 15

Narration:
Login-ൽ password bcrypt hash-മായി compare ചെയ്യും. ശരിയാണെങ്കിൽ 15 minutes valid ആയ ഒരു JWT access token കിട്ടും.

On screen: POST /api/auth/login { email, password } → { accessToken, user }. Access token: 15 min. Wrong email or wrong password both give the same 401.

Visual: A password goes through a bcrypt lock icon, and a token card with a 15:00 timer comes out.

## 16

Narration:
Login-ന്റെ കൂടെ 7 days valid ആയ refresh token ഒരു httpOnly cookie ആയി set ചെയ്യും. JavaScript-ന് ആ cookie വായിക്കാൻ പറ്റില്ല.

On screen: Set-Cookie: refreshToken; HttpOnly; SameSite=Lax; Path=/api/auth; 7 days. Login rate limit: 10 attempts per 15 minutes.

Visual: A cookie drops into the browser jar; a JavaScript hand reaches for it and is blocked.

## 17

Narration:
Access token expire ആയാൽ API 401 തരും. അപ്പോൾ frontend ഒരു തവണ refresh ചെയ്ത് ആ request വീണ്ടും അയക്കും.

On screen: request → 401 → POST /api/auth/refresh → new accessToken → same request retried → 200. Source: client/src/lib/api.ts interceptor.

Visual: A request bounces off with a 401, a refresh arrow loops around once, and the request goes through.

## 18

Narration:
authenticate middleware token verify ചെയ്ത് user-ന്റെ role എടുക്കും. requireRole ADMIN എന്നത് ASP.NET-ലെ Authorize Roles പോലെ തന്നെയാണ്.

On screen: router.get('/', authenticate, requireRole('ADMIN'), controller.list) next to C#: [Authorize(Roles = "Admin")].

Visual: The Express line and the C# attribute slide together and snap side by side.

## 19

Narration:
Role check മാത്രം പോരാ. ഒരു teacher വേറെ ഒരാളുടെ course തുറന്നാൽ service 403 തിരിച്ചു തരും.

On screen: Sarah Mitchell (CS101, CS201) requests MATH110, taught by David Okafor → 403 FORBIDDEN, "You do not teach this course" (assertTeachesCourse).

Visual: A course door with a different name plate stays shut and stamps 403.

## 20

Narration:
Attendance എടുക്കാൻ teacher ഒരു date select ചെയ്ത് ഓരോ student-നും Present, Late, Absent mark ചെയ്യും.

On screen: Attendance · Introduction to Programming (CS101, 20 students), 11-teacher-attendance.png: date picker, Mark everyone present, Present / Late / Absent per row.

Visual: Cursor clicks Mark everyone present, then flips one row to Late and one to Absent.

## 21

Narration:
Save ചെയ്യുമ്പോൾ മുഴുവൻ class-ഉം ഒറ്റ PUT request ആയി പോകും. Course-ൽ enroll ചെയ്യാത്ത student ഉണ്ടെങ്കിൽ 400 കിട്ടും.

On screen: PUT /api/courses/:courseId/attendance { date: "2026-12-11", records: [{ studentId, status }] } → { saved: 20 }.

Visual: All rows compress into one request envelope that flies to the server.

## 22

Narration:
Service എല്ലാ rows-ഉം ഒരു Prisma transaction-ൽ upsert ചെയ്യും. ഒരേ date വീണ്ടും save ചെയ്താൽ duplicate ഉണ്ടാകില്ല, പഴയ record update ആകും.

On screen: prisma.$transaction(records.map(r => prisma.attendance.upsert({ where: { enrollmentId_date }, create, update }))).

Visual: Saving twice: on the second save the existing rows change colour in place instead of new rows appearing.

## 23

Narration:
Attendance percentage എന്നാൽ present-ഉം late-ഉം കൂട്ടി total കൊണ്ട് divide ചെയ്തതാണ്. Late ആയാലും attended ആയിട്ടാണ് count ചെയ്യുന്നത്.

On screen: (PRESENT + LATE) ÷ total × 100, 1 decimal. Aisha Khan, CS101: (17 present + 1 late) ÷ 21 records = 85.7%.

Visual: Present and Late tiles merge into one bar beside the total, and the percentage counts up.

## 24

Narration:
Seed-ൽ മൂന്ന് assessments ഉണ്ട്: Assignment 1 20-ൽ, Quiz 1 10-ൽ, Midterm 100-ൽ. Score max score-നെക്കാൾ കൂടിയാൽ 400 കിട്ടും.

On screen: Assessment chips: Assignment 1 / 20, Quiz 1 / 10, Midterm / 100. Entering 12 / 10 → 400 VALIDATION_ERROR.

Visual: The chips drop in; an over-max score shakes and turns red.

## 25

Narration:
Gradebook-ൽ select ചെയ്ത assessment-ന്റെ column മാത്രം editable ആകും. Grades save ചെയ്യുന്നതും attendance പോലെ upsert തന്നെയാണ്.

On screen: Gradebook for CS101 (12-teacher-gradebook.png), the Assignment 1 column highlighted and editable. PUT /api/courses/:courseId/grades { assessment, maxScore, records }.

Visual: The selected column tints in the accent colour while the other columns dim.

## 26

Narration:
ഓരോ grade-ന്റെയും percentage score-നെ max score കൊണ്ട് divide ചെയ്തതാണ്. Course average-ഉം overall average-ഉം simple averages ആണ്, credits വെച്ച് weight ചെയ്യുന്നില്ല.

On screen: Aisha Khan, CS101: 16/20 = 80.0%, 8/10 = 80.0%, 80.5/100 = 80.5% → course average 80.2%. All 9 assessments in CS101, CS201, BUS120 → overall 80.5% (15-student-grades.png). Not credit-weighted: a decision noted in NOTES.md.

Visual: Three percentages collapse into a course average, then three course rows pour into one overall number.

## 27

Narration:
Frontend-ൽ ഓരോ feature-നും ഒരു folder ഉണ്ട്, അതിൽ api.ts-ഉം pages-ഉം forms-ഉം. Data TanStack Query വഴിയാണ് വരുന്നത്, save കഴിഞ്ഞാൽ table തനിയെ refresh ആകും.

On screen: client/src/features/: auth, dashboard, students, teachers, courses, attendance, grades, student-portal. Inside students/: api.ts, StudentsPage.tsx, StudentFormDialog.tsx, StudentDetailsDialog.tsx, schema.ts. useMutation → invalidateQueries.

Visual: Feature folders unfold; a saved row triggers the table above it to refresh with a small toast.

## 28

Narration:
എല്ലാ API calls-ഉം lib/api.ts-ലെ ഒരൊറ്റ Axios instance വഴിയാണ് പോകുന്നത്. Access token memory-യിൽ മാത്രമേ ഉള്ളൂ, localStorage-ൽ വെക്കുന്നില്ല.

On screen: client/src/lib/api.ts: axios.create({ withCredentials: true }); request interceptor adds Authorization: Bearer <token>; response interceptor handles 401.

Visual: Many component calls funnel into one Axios pipe; the token sits in a memory chip, not a storage box.

## 29

Narration:
ഓരോ role-ന്റെയും pages ProtectedRoute-ന് ഉള്ളിലാണ്, തെറ്റായ role ആണെങ്കിൽ സ്വന്തം home page-ലേക്ക് തിരിച്ചു വിടും. പക്ഷേ ശരിക്കുള്ള security എപ്പോഴും server-ൽ ആണ്.

On screen: App.tsx: ProtectedRoute role=ADMIN / TEACHER / STUDENT wrapping AppShell. Student types /admin/students → redirected to /student.

Visual: The URL bar types /admin, then snaps back to /student; a shield icon on the server side lights up.

## 30

Narration:
Testing-ൽ ആദ്യത്തെ level Jest-ഉം Supertest-ഉം വെച്ചുള്ള 32 API tests ആണ്. അവ ems_test എന്ന separate database-ൽ ആണ് run ചെയ്യുന്നത്.

On screen: npm test → Tests: 32 passed (auth.test.ts 11, courses.test.ts 21). Database: ems_test.

Visual: A terminal prints the test list, ending in a green 32 passed.

## 31

Narration:
Playwright വെച്ച് real Chrome-ൽ 16 end-to-end tests ഉണ്ട്, attendance save ചെയ്ത് reload ചെയ്ത് വരെ check ചെയ്യും. Running server-നെതിരെ 35 checks ഉള്ള ഒരു smoke script-ഉം ഉണ്ട്.

On screen: npm run test:e2e → 16 passed (auth 6, admin 4, teacher-student 6). npm run smoke → All 35 checks passed.

Visual: A browser window clicks through login and attendance on its own, then two green counters appear.

## 32

Narration:
ചുരുക്കത്തിൽ: 7 tables, center-ൽ Enrollment, controller-service layers, JWT-ഉം roles-ഉം, upsert. ഇത്രയും ഓർത്താൽ interview-ൽ ഈ system confident ആയി explain ചെയ്യാം.

On screen: Recap: 7 tables · Enrollment at the centre · routes → controller → service → Prisma · JWT + roles + ownership · upsert for attendance and grades · 32 + 16 + 35 checks.

Visual: Recap items stack up one by one, then fade to the EMS title card.
