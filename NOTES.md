# Notes

Build notes for the EMS backend, plus a map from each Node concept to its nearest ASP.NET Core equivalent. The README is the spec. This file covers what was built and the decisions taken along the way.

## Running it

```bash
npm install                                   # also runs `prisma generate`
cp server/.env.example server/.env            # then set real JWT secrets
npm run db:up                                 # Postgres 17 in Docker, host port 5433
npm run db:migrate                            # prisma migrate deploy
npm run db:seed                               # demo data (wipes and refills)
npm run dev                                   # API on http://localhost:4000/api, docs at /api/docs

npm test                                      # Jest + Supertest against the ems_test database
npm run smoke                                 # end-to-end check against the running server
```

## Following one request through the code

`PUT /api/courses/:courseId/attendance`:

1. `src/app.ts`: global middleware, then `app.use('/api/courses/:courseId/attendance', attendanceRouter)`
2. `modules/attendance/attendance.routes.ts`: `authenticate` → `requireRole('TEACHER')` → `validate(...)` → controller
3. `attendance.controller.ts`: reads `req`, calls the service, writes `res`
4. `attendance.service.ts`: checks that the teacher owns the course, then upserts every row in one transaction
5. Anything thrown along the way ends up in `middleware/errorHandler.ts`

Every module has the same four files: `*.routes.ts`, `*.controller.ts`, `*.service.ts` and `*.schema.ts`.

## Node / Express → ASP.NET Core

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

## Decisions not spelled out in the README

- **Postgres on port 5433.** Docker maps it to 5433 because a Postgres was already running on 5432 on this machine. `.env.example` matches.
- **Prisma 6 (6.19.3), not 7/8.** npm's `latest` tag for Prisma was an 8.0 release candidate. Prisma 7 requires driver adapters and a `prisma.config.ts`. Prisma 6 is the stable, widely documented setup. `@prisma/client` is v6 too.
- **TypeScript 5.9 and Jest 29.** `latest` is now TypeScript 7. I pinned 5.x, the line ts-jest 29 is built and tested against.
- **Separate test database.** `npm test` uses `ems_test` (`server/.env.test`), so tests never touch dev data. `pretest` runs `prisma migrate deploy` and then the seed. `prisma migrate reset` isn't used: Prisma blocks it when an AI agent runs it, and deploy + seed gives the same clean state without dropping the database.
- **Deleting a student or teacher deletes their login (User) too.** The cascades then remove enrollments, attendance and grades, or unassign courses.
- **"Late" counts as attended** in attendance percentages, both for students and for the dashboard trend.
- **Overall grade average** is the mean of every assessment percentage across all courses. It is not credit-weighted.
- **"Active enrollments" on the dashboard** is simply the number of enrollments. The schema has no status field for enrollments.
- **Attendance trend** returns only days that have records, which skips weekends. The seed creates attendance for weekdays in the last 30 days.
- **Attendance and grades are owning-teacher only,** as the README table says. Admins get 403 there.
- **Refresh** returns a new access token. The refresh token is not rotated. The cookie is scoped to `/api/auth`, `httpOnly` and `sameSite=lax`, and `secure` is set in production.
- **Login rate limit:** 10 attempts per IP per 15 minutes. The limit is relaxed when `NODE_ENV=test`.
- **List endpoints** whitelist `sortBy` per resource (students: name, email, rollNumber, yearOfStudy, createdAt). `limit` is capped at 100.
- **Demo data** is deterministic (fixed random seed). Every demo account of a role shares that role's password.
- `GET /api/health` was added for health checks.
