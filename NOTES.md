# Notes

Build notes for EMS (API and web app), plus a map from each concept to its nearest ASP.NET Core equivalent. The README is the spec. This file covers what was built and the decisions taken along the way.

## Running it

```bash
npm install                                   # both apps; also runs `prisma generate`
cp server/.env.example server/.env            # then set real JWT secrets
cp client/.env.example client/.env
npm run db:up                                 # Postgres 17 in Docker, host port 5433
npm run db:migrate                            # prisma migrate deploy
npm run db:seed                               # demo data (wipes and refills)
npm run dev                                   # API :4000 and web app :5173 together

npm test                                      # API: Jest + Supertest against the ems_test database
npm run test:e2e                              # Web: Playwright, real browser, own API + ems_test
npm run screenshots                           # regenerates docs/screenshots/
npm run smoke                                 # end-to-end API check against the running dev server
```

Playwright uses the Google Chrome installed on the machine (`channel: 'chrome'`), so no browser download is needed. To use Playwright's bundled Chromium instead, run `npx playwright install chromium` and remove that line from `playwright.config.ts`.

## Following one request through the code

A teacher clicks **Save attendance**:

1. `client/src/features/attendance/AttendancePage.tsx` calls `save.mutateAsync(...)`
2. `features/attendance/api.ts` → `useSaveAttendance` → `api.put('/courses/:id/attendance')`
3. `client/src/lib/api.ts` (Axios) adds `Authorization: Bearer …`. On a 401 it refreshes the token once and retries.
4. `server/src/app.ts`: global middleware, then `app.use('/api/courses/:courseId/attendance', attendanceRouter)`
5. `modules/attendance/attendance.routes.ts`: `authenticate` → `requireRole('TEACHER')` → `validate(...)` → controller
6. `attendance.controller.ts` reads `req`, calls the service and writes `res`
7. `attendance.service.ts` checks the teacher owns the course, then upserts every row in one transaction
8. Back in the browser, TanStack Query invalidates `['attendance', courseId, date]`, the sheet refetches, and a toast confirms the save

Every server module has the same four files: `*.routes.ts`, `*.controller.ts`, `*.service.ts` and `*.schema.ts`. Every client feature folder has an `api.ts` (data hooks), its pages, and for forms a `schema.ts` and a `*FormDialog.tsx`.

## Server: Node / Express → ASP.NET Core

| This project | ASP.NET Core equivalent | Notes |
|---|---|---|
| `src/server.ts` | `Program.cs` (`app.Run()`) | Starts the HTTP listener. |
| `src/app.ts` (`app.use(...)` in order) | `Program.cs` middleware pipeline | Order matters in the same way. `errorHandler` sits last because Express identifies error middleware by its 4 parameters. |
| `express.Router()` + `*.routes.ts` | `[Route]` attributes / `MapGroup` | Routes list their middleware explicitly instead of using attributes. |
| `*.controller.ts` functions | Controller actions | Plain exported functions. No class, so nothing to inject. |
| `*.service.ts` | Services registered in DI | Modules imported directly (`import * as coursesService`). Node has no DI container by default. A module is loaded once, so it behaves like a singleton. |
| `lib/prisma.ts` (`PrismaClient`) | `DbContext` | One shared instance holding the connection pool. |
| `prisma/schema.prisma` | Entity classes + `OnModelCreating` | Models, relations, unique keys and cascade rules all in one file. |
| `prisma migrate dev` / `migrate deploy` | `dotnet ef migrations add` / `dotnet ef database update` | SQL migrations live in `prisma/migrations/`. |
| `prisma.$transaction([...])` | `BeginTransaction()` / one `SaveChanges()` | Used for the attendance and grade upserts. |
| `include: { ... }` | `.Include(...)` | Eager loading. |
| `*.schema.ts` (Zod) + `validate` middleware | DataAnnotations / FluentValidation + `[ApiController]` auto-400 | Zod also produces the TypeScript type (`z.infer`), much like a DTO class. |
| `toStudentDto(...)` | DTO / AutoMapper profile | Mapped by hand, so the password hash never leaves the service. |
| `authenticate` middleware | `AddAuthentication().AddJwtBearer()` | Fills `req.user` (≈ `HttpContext.User`). |
| `requireRole('ADMIN')` | `[Authorize(Roles = "Admin")]` | |
| `assertTeachesCourse(...)` in the service | Resource-based authorization (`IAuthorizationService`) | "Is this *your* course?" has to check the database, so it lives in the service. |
| `ApiError` + `errorHandler` | Exception filter / `UseExceptionHandler` + `ProblemDetails` | One JSON error shape: `{ error: { code, message, details? } }`. |
| `config/env.ts` (Zod) | `appsettings.json` + `IOptions<T>` + `ValidateOnStart()` | Reads `.env`. The app exits at startup if anything is missing. |
| `lib/logger.ts` (pino) + `pino-http` | `ILogger` + request logging middleware | JSON logs. Authorization headers and cookies are redacted. |
| `docs/openapi.ts` + swagger-ui-express | Swashbuckle | The spec is written by hand rather than generated from attributes. |
| Jest + Supertest | xUnit + `WebApplicationFactory` | Tests call the real app in-process, against a real test database. |
| `async`/`await` | `async`/`await` | Same syntax. Node runs it on one thread with an event loop instead of the thread pool, so CPU-heavy work blocks every request. |
| Express 5 async error forwarding | Exceptions bubbling to the middleware | No `try/catch` needed in controllers. |

## Client: React → ASP.NET equivalents

The client is a single-page app: the browser downloads it once, then talks JSON to the API. The closest .NET comparison is Blazor WebAssembly. Where Razor Pages / MVC thinking helps, it's noted below.

| This project | Closest .NET idea | Notes |
|---|---|---|
| `main.tsx` (providers wrapping `<App/>`) | `Program.cs` service registration | Query cache, theme, router and auth state are made available to every component. |
| `App.tsx` (`<Route path=... element=...>`) | Endpoint routing / `@page "/admin/students"` | All routes in one file. |
| `ProtectedRoute role="ADMIN"` | `[Authorize(Roles = "Admin")]` on a page | UX only. The API enforces the same rules. |
| `components/layout/AppShell.tsx` | `_Layout.cshtml` / `MainLayout.razor` | Sidebar, top bar and `<Outlet/>` (≈ `@RenderBody()`). |
| A page component (`StudentsPage.tsx`) | Razor Page / Blazor component | A function that returns markup. It re-runs when its state changes. |
| `useState` | A component field that triggers re-render | |
| `features/*/api.ts` hooks (TanStack Query) | Typed `HttpClient` service + `IMemoryCache` | `useQuery` = cached GET with loading/error state. `useMutation` = POST/PUT/DELETE, then invalidate the affected cache keys. |
| `lib/api.ts` (Axios instance + interceptors) | `HttpClient` + `DelegatingHandler` | Adds the bearer token. On 401 it refreshes once and retries the request. |
| `context/AuthContext.tsx` | `AuthenticationStateProvider` | Holds the current user. `login()` / `logout()`. |
| `features/*/schema.ts` (Zod) + react-hook-form | `EditForm` + DataAnnotations / FluentValidation | Same validation approach as the server. Messages appear under each field. |
| `components/ui/*` (shadcn/ui) | A component library you own | The source is copied into the repo, not installed as a black box, so it can be restyled. |
| `components/data-table/DataTable.tsx` | A grid component with server paging | The API does search, sort and paging. The table only renders the current page. |
| Playwright (`e2e/`) | Playwright for .NET / Selenium | Drives a real browser against a real API and database. |

## Design

- Neutral zinc palette. A single blue accent marks the active nav item, the charts and the selected gradebook column. Green, amber and red appear only on attendance statuses.
- Inter, a tight type scale, 1px borders and small radii. No shadows except on popovers and dialogs.
- Totals use one bordered panel with dividers, not a row of separate cards. Teacher courses are rows in one list, each with its numbers and actions.
- Every list has a loading skeleton, an empty state and toasts for each change. Light and dark mode are both supported.
- Tablet and phone: the sidebar collapses to icons, and less important table columns are hidden.

## Decisions not spelled out in the README

- **Postgres on port 5433.** Docker maps it to 5433 because a Postgres was already running on 5432 on this machine. `.env.example` matches.
- **Prisma 6 (6.19.3), not 7/8.** npm's `latest` tag for Prisma was an 8.0 release candidate. Prisma 7 requires driver adapters and a `prisma.config.ts`. Prisma 6 is the stable, widely documented setup.
- **TypeScript 5.9, Jest 29, Vite 7, TanStack Table 8, React Router 7.** These are the current stable majors I know well. Newer majors (TypeScript 7, Vite 8, Table 9, Router 8) exist, but they add risk and nothing this project needs.
- **shadcn/ui components were written into `components/ui/` by hand**, following shadcn's source, instead of running the shadcn CLI. The CLI needs interactive prompts and network access.
- **Separate test database.** `npm test` and `npm run test:e2e` use `ems_test`. Setup runs `prisma migrate deploy` and then the seed. `prisma migrate reset` isn't used: Prisma blocks it when an AI agent runs it, and deploy + seed gives the same clean state without dropping the database.
- **Deleting a student or teacher deletes their login (User) too.** The cascades then remove enrollments, attendance and grades, or unassign courses.
- **"Late" counts as attended** in attendance percentages, both for students and for the dashboard trend.
- **Overall grade average** is the mean of every assessment percentage across all courses. It is not credit-weighted.
- **"Active enrollments" on the dashboard** is simply the number of enrollments. The schema has no status field for enrollments.
- **Attendance trend** returns only days that have records, which skips weekends. The seed creates attendance for weekdays in the last 30 days.
- **Attendance and grades are owning-teacher only,** as the README table says. Admins get 403 there.
- **Teacher roster (FR-14)** opens in a dialog from "My courses". The attendance sheet and gradebook also list the full class.
- **Date picker** is the browser's native `<input type="date">`. Future dates are blocked.
- **Student and teacher "view"** (FR-9, FR-10) is a details dialog opened from the table, not a separate page. The README's page list has no detail routes for them.
- **Refresh** returns a new access token. The refresh token is not rotated. The access token lives only in memory, and the cookie is `httpOnly`, `sameSite=lax`, scoped to `/api/auth`.
- **Login rate limit:** 10 attempts per IP per 15 minutes. The limit is relaxed when `NODE_ENV=test`.
- **List endpoints** whitelist `sortBy` per resource. `limit` is capped at 100.
- **Demo data** is deterministic (fixed random seed). Every demo account of a role shares that role's password. The login page has buttons that fill in the demo accounts.
- `GET /api/health` was added for health checks.
