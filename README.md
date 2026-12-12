# EMS: Education Management System

A full-stack education management system for a school or college. Admins manage students, teachers and courses; teachers take attendance and enter grades; students see their own courses, attendance and results.

The backend is a **Node.js + Express + TypeScript REST API** on **PostgreSQL** (via Prisma). The frontend is a **React + shadcn/ui** single-page app.

> Status: API and web app built and tested (Jest + Supertest for the API, Playwright end to end). Screenshots are in `docs/screenshots/`. NOTES.md has the build decisions and the ASP.NET equivalents.

---

## Table of contents
1. [Roles and features](#1-roles-and-features)
2. [Functional requirements](#2-functional-requirements)
3. [Non-functional requirements](#3-non-functional-requirements)
4. [Tech stack](#4-tech-stack)
5. [Architecture](#5-architecture)
6. [Request lifecycle](#6-request-lifecycle-one-request-end-to-end)
7. [Database schema](#7-database-schema)
8. [API reference](#8-api-reference)
9. [Folder structure](#9-folder-structure)
10. [Frontend](#10-frontend)
11. [Getting started](#11-getting-started)
12. [Demo accounts](#12-demo-accounts)
13. [Scripts](#13-scripts)

---

## 1. Roles and features

| Role | What they can do |
|---|---|
| **Admin** | Dashboard with stats and charts · Create / edit / delete students, teachers and courses · Assign a teacher to a course · Enroll / unenroll students |
| **Teacher** | See only their own courses · View each course's roster · Mark attendance by date · Enter and update grades |
| **Student** | See enrolled courses · Attendance % per course · Grades per assessment and overall average |

Each role sees a different sidebar and can call only the API routes allowed for that role. The **server** enforces this, not just the UI.

---

## 2. Functional requirements

### 2.1 Authentication and authorization
- FR-1: Users log in with email and password.
- FR-2: Passwords are stored **hashed with bcrypt**, never in plain text.
- FR-3: A successful login returns a short-lived **JWT access token** (15 min) and sets a long-lived **refresh token** (7 days) in an `httpOnly` cookie.
- FR-4: When the access token expires, the client silently calls `/auth/refresh` to get a new one.
- FR-5: `GET /auth/me` returns the logged-in user and their role.
- FR-6: Logout clears the refresh cookie.
- FR-7: Every protected route checks **authentication** (valid token) and **authorization** (the right role).

### 2.2 Admin
- FR-8: Dashboard shows total students, teachers, courses and active enrollments, plus enrollments per course (bar chart) and attendance rate over the last 30 days (line chart).
- FR-9: Students: list (with search, sort and pagination), create, view, edit, delete.
- FR-10: Teachers: list, create, view, edit, delete.
- FR-11: Courses: list, create, view, edit, delete; assign one teacher per course.
- FR-12: Enroll a student into a course and remove them from it. The same student can't be enrolled in the same course twice.

### 2.3 Teacher
- FR-13: See a list of courses they teach, with student count and average grade.
- FR-14: Open a course to see its roster.
- FR-15: Mark attendance for a date (Present / Absent / Late) for the whole class in one save. Saving again for the same date updates the records instead of duplicating them.
- FR-16: Enter or update grades per assessment (e.g. *Assignment 1*, *Midterm*, *Final*) with a score and max score.

### 2.4 Student
- FR-17: See enrolled courses with teacher name and credits.
- FR-18: See attendance % per course and a history of attendance records.
- FR-19: See grades per course and an overall average percentage.

### 2.5 Lists
- FR-20: All list endpoints support `?page=&limit=&search=&sortBy=&order=` and return pagination metadata.

### 2.6 Seed data
- FR-21: One command fills the database with realistic demo data: 1 admin, 6 teachers, ~40 students, 8 courses, enrollments, 30 days of attendance and several assessments with grades.

---

## 3. Non-functional requirements

| # | Requirement | How it's met |
|---|---|---|
| NFR-1 | **Input validation** | Every request body, query and param is validated with **Zod** before it reaches the controller. Bad input returns `400` with field-level details. |
| NFR-2 | **Centralized error handling** | One error middleware turns every error into the same JSON shape. Express 5 forwards errors from `async` handlers automatically, so there's no `try/catch` in every controller. |
| NFR-3 | **Consistent API responses** | Success: `{ data, meta? }`. Error: `{ error: { code, message, details? } }`. |
| NFR-4 | **Security** | `helmet` security headers, CORS limited to the client origin, rate limiting on `/auth/login`, bcrypt hashing, `httpOnly` refresh cookie, role checks on the server. |
| NFR-5 | **Configuration** | All config comes from environment variables, validated at startup with Zod. The app **refuses to start** if a required variable is missing. |
| NFR-6 | **Logging** | Structured JSON request logs with `pino`. |
| NFR-7 | **API documentation** | Interactive Swagger UI at `/api/docs`. |
| NFR-8 | **Testing** | Integration tests with **Jest + Supertest** for auth and courses. |
| NFR-9 | **Data integrity** | Foreign keys, unique constraints (`studentId + courseId`, `enrollmentId + date`) and cascading deletes in the database. |
| NFR-10 | **Local setup in minutes** | PostgreSQL in Docker Compose; one command to migrate and seed. |
| NFR-11 | **Clean UI** | Consistent design system (shadcn/ui), light and dark mode, loading skeletons, empty states, toasts for feedback. |

---

## 4. Tech stack

### Backend
| Tech | Why |
|---|---|
| **Node.js 20** | Non-blocking, event-driven runtime that suits I/O-heavy APIs. |
| **Express 5** | Minimal, widely used HTTP framework. v5 handles async errors natively. |
| **TypeScript** | Type safety across the codebase, catching mistakes at compile time (like C#). |
| **PostgreSQL** | Relational data (students ↔ courses ↔ grades) suits a relational DB. |
| **Prisma ORM** | Type-safe queries, schema-first migrations; the Node counterpart to Entity Framework. |
| **Zod** | Runtime validation that also gives TypeScript types. |
| **jsonwebtoken + bcrypt** | Stateless JWT auth and secure password hashing. |
| **pino** | Fast structured logging. |
| **helmet, cors, express-rate-limit** | Security basics. |
| **swagger-ui-express** | Interactive API docs. |
| **Jest + Supertest** | Integration tests against the real Express app. |

### Frontend
| Tech | Why |
|---|---|
| **React + Vite + TypeScript** | Fast dev server, typed components. |
| **shadcn/ui + Tailwind CSS v4** | Accessible, well-designed components we own and can restyle. |
| **TanStack Query** | Server-state caching, loading and error states, refetching. |
| **TanStack Table** | Sortable, paginated data tables. |
| **React Router** | Client-side routing with role-protected routes. |
| **react-hook-form + Zod** | Forms validated with the same approach as the backend. |
| **Recharts** (via shadcn charts) | Dashboard charts. |
| **Axios** | HTTP client with an interceptor for automatic token refresh. |
| **lucide-react, sonner** | Icons and toast notifications. |

### ASP.NET Core → Node.js mapping
| ASP.NET Core | This project |
|---|---|
| `Program.cs` middleware pipeline | `app.ts` → `app.use(...)` in order |
| Controllers / Actions | `*.routes.ts` + `*.controller.ts` |
| Services (DI) | `*.service.ts`, imported where needed |
| Entity Framework / DbContext | Prisma Client (`lib/prisma.ts`) |
| EF Migrations | `prisma migrate` |
| Data Annotations / FluentValidation | Zod schemas + `validate` middleware |
| `[Authorize(Roles = "Admin")]` | `authenticate` + `requireRole('ADMIN')` middleware |
| Exception filter / `UseExceptionHandler` | `errorHandler` middleware |
| `appsettings.json` + Options | `.env` + `config/env.ts` (Zod-validated) |
| `ILogger` | `pino` |
| Swashbuckle | `swagger-ui-express` |
| async/await on the **thread pool** | async/await on a **single-threaded event loop** |

---

## 5. Architecture

**Layered architecture, organized by feature modules.** Each feature (students, courses, …) has its own folder with the same four files, so the code is easy to navigate and each layer has one job.

```mermaid
flowchart LR
    subgraph Client["React SPA (Vite)"]
        UI[Pages and components] --> RQ[TanStack Query]
        RQ --> AX[Axios + refresh interceptor]
    end

    AX -- "HTTPS / JSON + Bearer JWT" --> MW

    subgraph API["Express API (Node.js)"]
        MW["Global middleware<br/>helmet · cors · json · cookies · logger · rate-limit"]
        MW --> R[Router]
        R --> AU["authenticate<br/>(verify JWT)"]
        AU --> RR["requireRole<br/>(authorization)"]
        RR --> V["validate<br/>(Zod)"]
        V --> C["Controller<br/>(HTTP in/out)"]
        C --> S["Service<br/>(business logic)"]
        S --> P["Prisma Client<br/>(data access)"]
        EH["errorHandler<br/>(single JSON error shape)"]
        C -. throws .-> EH
        S -. throws .-> EH
    end

    P --> DB[(PostgreSQL)]
```

| Layer | Responsibility | Knows about HTTP? | Knows about DB? |
|---|---|---|---|
| **Routes** | Map URL + method → middleware chain → controller | Yes | No |
| **Middleware** | Cross-cutting: auth, roles, validation, errors, logging | Yes | No |
| **Controller** | Read `req`, call the service, send `res` | Yes | No |
| **Service** | Business rules (e.g. "no duplicate enrollment", "teacher can only grade own course") | No | Via Prisma |
| **Prisma** | Typed queries and transactions | No | Yes |

**Why this design?**
- **Separation of concerns:** services can be tested and reused without HTTP.
- **Feature folders** grow cleanly: a new feature is one new folder.
- **Stateless API** (JWT): any number of server instances can run behind a load balancer.
- **Modular monolith:** one deployable app with clear internal boundaries. That's the right size for an EMS, and a module could be split into a microservice later if it ever needed to scale on its own.

---

## 6. Request lifecycle (one request end to end)

**Example: a teacher saves attendance.** `PUT /api/courses/:courseId/attendance`

1. **Client:** the Attendance page submits the form. Axios attaches `Authorization: Bearer <accessToken>`.
2. **Global middleware:** `helmet` sets headers, `cors` checks the origin, `express.json()` parses the body, `pino-http` logs the request.
3. **Router** matches `PUT /courses/:courseId/attendance`.
4. **`authenticate`** verifies the JWT signature and expiry and puts `{ id, role }` on `req.user`. If the token is invalid → `401`.
5. **`requireRole('TEACHER')`**: if the user isn't a teacher → `403`.
6. **`validate(markAttendanceSchema)`** checks `{ date, records: [{ studentId, status }] }` with Zod. Bad input → `400` with field errors.
7. **Controller** pulls `courseId`, `date` and `records` from the request and calls `attendanceService.mark(...)`.
8. **Service** checks that this teacher owns the course (otherwise `403`), then runs a **Prisma transaction** that *upserts* one attendance row per student for that date.
9. **PostgreSQL** enforces the unique `(enrollmentId, date)` constraint, so there are never any duplicates.
10. **Controller** responds `200 { data: { saved: 32 } }`.
11. If anything throws at steps 4–9, Express 5 passes it to **`errorHandler`**, which returns `{ error: { code, message } }` with the right status.
12. **Client:** TanStack Query invalidates the attendance cache, the table refreshes, and a toast says "Attendance saved".

---

## 7. Database schema

```mermaid
erDiagram
    User ||--o| Student : "has profile"
    User ||--o| Teacher : "has profile"
    Teacher ||--o{ Course : teaches
    Student ||--o{ Enrollment : has
    Course ||--o{ Enrollment : has
    Enrollment ||--o{ Attendance : has
    Enrollment ||--o{ Grade : has

    User {
        uuid id PK
        string email UK
        string passwordHash
        string name
        Role role "ADMIN | TEACHER | STUDENT"
        datetime createdAt
    }
    Student {
        uuid id PK
        uuid userId FK, UK
        string rollNumber UK
        date dateOfBirth
        string phone
        string guardianName
        int yearOfStudy
    }
    Teacher {
        uuid id PK
        uuid userId FK, UK
        string employeeId UK
        string department
        string phone
    }
    Course {
        uuid id PK
        string code UK
        string title
        string description
        int credits
        uuid teacherId FK "nullable"
    }
    Enrollment {
        uuid id PK
        uuid studentId FK
        uuid courseId FK
        datetime enrolledAt
    }
    Attendance {
        uuid id PK
        uuid enrollmentId FK
        date date
        Status status "PRESENT | ABSENT | LATE"
    }
    Grade {
        uuid id PK
        uuid enrollmentId FK
        string assessment
        decimal score
        decimal maxScore
    }
```

**Constraints**
- `Enrollment (studentId, courseId)` unique: no double enrollment.
- `Attendance (enrollmentId, date)` unique: one record per student per day.
- `Grade (enrollmentId, assessment)` unique: one score per assessment.
- Deleting a student or course cascades to their enrollments, attendance and grades.
- Deleting a teacher sets `Course.teacherId` to `null`.

---

## 8. API reference

Base URL: `http://localhost:4000/api` · Interactive docs: `http://localhost:4000/api/docs`

### Auth
| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/auth/login` | Public (rate-limited) | Email + password → access token; sets refresh cookie |
| POST | `/auth/refresh` | Refresh cookie | New access token |
| POST | `/auth/logout` | Any | Clears refresh cookie |
| GET | `/auth/me` | Any logged-in | Current user + role |

### Dashboard
| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/dashboard/stats` | Admin | Totals, enrollments per course, 30-day attendance trend |

### Students
| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/students` | Admin | Paginated list (`search`, `sortBy`, `order`, `page`, `limit`) |
| POST | `/students` | Admin | Create student (also creates their login) |
| GET | `/students/:id` | Admin | Student detail with enrollments |
| PATCH | `/students/:id` | Admin | Update |
| DELETE | `/students/:id` | Admin | Delete |
| GET | `/students/me/courses` | Student | My courses |
| GET | `/students/me/attendance` | Student | My attendance % and history |
| GET | `/students/me/grades` | Student | My grades and overall average |

### Teachers
| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/teachers` | Admin | Paginated list |
| POST | `/teachers` | Admin | Create teacher (also creates their login) |
| GET | `/teachers/:id` | Admin | Teacher detail with courses |
| PATCH | `/teachers/:id` | Admin | Update |
| DELETE | `/teachers/:id` | Admin | Delete |
| GET | `/teachers/me/courses` | Teacher | My courses with student count and average grade |

### Courses and enrollments
| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/courses` | Admin | Paginated list |
| POST | `/courses` | Admin | Create course |
| GET | `/courses/:id` | Admin, owning Teacher | Course detail |
| PATCH | `/courses/:id` | Admin | Update (incl. assign teacher) |
| DELETE | `/courses/:id` | Admin | Delete |
| GET | `/courses/:id/students` | Admin, owning Teacher | Roster |
| POST | `/courses/:id/enrollments` | Admin | Enroll `{ studentId }` |
| DELETE | `/courses/:id/enrollments/:studentId` | Admin | Unenroll |

### Attendance and grades
| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/courses/:id/attendance?date=YYYY-MM-DD` | Owning Teacher | Attendance sheet for a date |
| PUT | `/courses/:id/attendance` | Owning Teacher | Save the whole sheet `{ date, records[] }` (upsert) |
| GET | `/courses/:id/grades` | Owning Teacher | Gradebook (students × assessments) |
| PUT | `/courses/:id/grades` | Owning Teacher | Save grades `{ assessment, maxScore, records[] }` (upsert) |

### Response format
```jsonc
// Success (list)
{ "data": [ /* … */ ], "meta": { "page": 1, "limit": 10, "total": 42, "totalPages": 5 } }

// Error
{ "error": { "code": "VALIDATION_ERROR", "message": "Invalid request", "details": { "email": "Invalid email" } } }
```

| Status | When |
|---|---|
| 200 / 201 / 204 | Success / created / deleted |
| 400 | Validation failed |
| 401 | Missing or invalid token |
| 403 | Logged in but wrong role or not the course owner |
| 404 | Resource not found |
| 409 | Conflict (duplicate email, already enrolled) |
| 429 | Too many login attempts |
| 500 | Unexpected server error (details logged, not leaked) |

---

## 9. Folder structure

```
ems/
├── README.md
├── docker-compose.yml          # PostgreSQL
├── package.json                # npm workspaces + root scripts
│
├── server/
│   ├── prisma/
│   │   ├── schema.prisma       # DB models
│   │   ├── migrations/
│   │   └── seed.ts             # demo data
│   ├── src/
│   │   ├── server.ts           # starts listening (entry point)
│   │   ├── app.ts              # builds the Express app + middleware order
│   │   ├── config/env.ts       # Zod-validated environment
│   │   ├── lib/
│   │   │   ├── prisma.ts       # single Prisma client
│   │   │   └── logger.ts       # pino
│   │   ├── middleware/
│   │   │   ├── authenticate.ts
│   │   │   ├── requireRole.ts
│   │   │   ├── validate.ts
│   │   │   ├── errorHandler.ts
│   │   │   └── notFound.ts
│   │   ├── utils/
│   │   │   ├── ApiError.ts
│   │   │   └── pagination.ts
│   │   ├── docs/openapi.ts     # Swagger spec
│   │   └── modules/
│   │       ├── auth/           # auth.routes.ts · auth.controller.ts · auth.service.ts · auth.schema.ts
│   │       ├── students/
│   │       ├── teachers/
│   │       ├── courses/
│   │       ├── enrollments/
│   │       ├── attendance/
│   │       ├── grades/
│   │       └── dashboard/
│   ├── tests/
│   │   ├── auth.test.ts
│   │   └── courses.test.ts
│   ├── .env.example
│   └── package.json
│
└── client/
    ├── src/
    │   ├── main.tsx · App.tsx  # providers + routes
    │   ├── lib/
    │   │   ├── api.ts          # Axios instance + refresh interceptor
    │   │   └── utils.ts
    │   ├── context/AuthContext.tsx
    │   ├── components/
    │   │   ├── ui/             # shadcn/ui components
    │   │   ├── layout/         # Sidebar, Topbar, AppShell
    │   │   ├── data-table/     # reusable table with search and pagination
    │   │   └── ProtectedRoute.tsx
    │   ├── features/           # one folder per feature: api hooks + pages + forms
    │   │   ├── auth/ · dashboard/ · students/ · teachers/ · courses/
    │   │   ├── attendance/ · grades/ · student-portal/
    │   └── styles/globals.css
    ├── .env.example
    └── package.json
```

---

## 10. Frontend

### Pages
| Role | Route | Page |
|---|---|---|
| All | `/login` | Split-screen login |
| Admin | `/admin` | Dashboard: stat cards + charts |
| Admin | `/admin/students` | Students table + create/edit dialog |
| Admin | `/admin/teachers` | Teachers table + create/edit dialog |
| Admin | `/admin/courses` | Courses table |
| Admin | `/admin/courses/:id` | Course detail: roster + enroll dialog |
| Teacher | `/teacher` | My courses (cards) |
| Teacher | `/teacher/courses/:id/attendance` | Attendance sheet with date picker |
| Teacher | `/teacher/courses/:id/grades` | Gradebook |
| Student | `/student` | Overview: courses, attendance %, average |
| Student | `/student/attendance` | Attendance per course + history |
| Student | `/student/grades` | Grades per course |

### Design guidelines
- **Near-black and ink.** Surfaces are near-black (dark) or warm off-white (light); data is drawn in ink. No gradients, glows or emoji headings.
- **Three bright colours, status only:** green = present / on track, yellow = late / needs attention, red-orange = absent / at risk. They always come with a word or number, never colour alone.
- **Large soft cards** (rounded-3xl, 1px border, soft shadow), **pill-shaped controls** and round ↗ icon buttons.
- A **diagonal hatch** marks the unfilled part of a scale: column tracks, progress bars, gauges, the area under the trend line.
- **Inter** at a light weight for big figures ("80.5 /100"), with the unit set smaller and muted.
- Collapsible **sidebar** + **top bar** (breadcrumbs, theme toggle, user menu).
- Real **data tables**: search, sort, pagination, row action menus.
- **Loading skeletons**, **empty states** and **toasts** everywhere data changes.
- **Light and dark mode.**
- Responsive down to tablet width.

---

## 11. Getting started

### Prerequisites
- Node.js 20+
- Docker (for PostgreSQL), or a local PostgreSQL install

### Setup
```bash
# 1. Install dependencies (both apps)
npm install

# 2. Environment files
cp server/.env.example server/.env
cp client/.env.example client/.env

# 3. Start PostgreSQL
npm run db:up

# 4. Create tables and load demo data
npm run db:migrate
npm run db:seed

# 5. Run API + web app together
npm run dev
```

| App | URL |
|---|---|
| Web app | http://localhost:5173 |
| API | http://localhost:4000/api |
| Swagger docs | http://localhost:4000/api/docs |

### Environment variables (`server/.env`)
| Variable | Example | Purpose |
|---|---|---|
| `PORT` | `4000` | API port |
| `DATABASE_URL` | `postgresql://ems:ems@localhost:5433/ems` (Docker maps Postgres to 5433) | PostgreSQL connection |
| `JWT_ACCESS_SECRET` | *(random string)* | Signs access tokens |
| `JWT_REFRESH_SECRET` | *(random string)* | Signs refresh tokens |
| `CLIENT_URL` | `http://localhost:5173` | Allowed CORS origin |
| `NODE_ENV` | `development` | Environment |

`client/.env`: `VITE_API_URL=http://localhost:4000/api`

---

## 12. Demo accounts

Created by `npm run db:seed`:

| Role | Email | Password |
|---|---|---|
| Admin | `admin@ems.dev` | `Admin@123` |
| Teacher | `teacher@ems.dev` | `Teacher@123` |
| Student | `student@ems.dev` | `Student@123` |

---

## 13. Scripts

| Command (from root) | What it does |
|---|---|
| `npm run dev` | Runs API and web app together |
| `npm run build` | Type-checks and builds both apps |
| `npm run db:up` / `db:down` | Start / stop PostgreSQL in Docker |
| `npm run db:migrate` | Apply Prisma migrations |
| `npm run db:seed` | Load demo data |
| `npm run db:studio` | Open Prisma Studio (DB browser) |
| `npm test` | Run API integration tests |
| `npm run test:e2e` | Run browser end-to-end tests (Playwright, uses installed Chrome) |
| `npm run screenshots` | Capture every screen into `docs/screenshots/` |
| `npm run smoke` | Quick end-to-end API check against the running dev server |
