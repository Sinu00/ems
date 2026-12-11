// Builds the Express app. The order of app.use(...) calls is the request pipeline,
// just like the middleware order in ASP.NET Core's Program.cs.
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import pinoHttp from 'pino-http';
import swaggerUi from 'swagger-ui-express';

import { env } from './config/env';
import { logger } from './lib/logger';
import { openApiSpec } from './docs/openapi';
import { errorHandler } from './middleware/errorHandler';
import { notFound } from './middleware/notFound';

import { authRouter } from './modules/auth/auth.routes';
import { dashboardRouter } from './modules/dashboard/dashboard.routes';
import { studentsRouter } from './modules/students/students.routes';
import { teachersRouter } from './modules/teachers/teachers.routes';
import { coursesRouter } from './modules/courses/courses.routes';
import { enrollmentsRouter } from './modules/enrollments/enrollments.routes';
import { attendanceRouter } from './modules/attendance/attendance.routes';
import { gradesRouter } from './modules/grades/grades.routes';

export function createApp() {
  const app = express();

  // 1. Global middleware
  app.use(helmet());
  app.use(cors({ origin: env.CLIENT_URL, credentials: true })); // credentials: allow the refresh cookie
  app.use(express.json({ limit: '1mb' }));
  app.use(cookieParser());
  app.use(pinoHttp({ logger }));

  // 2. Health check and API docs
  app.get('/api/health', (_req, res) => {
    res.json({ data: { status: 'ok' } });
  });
  app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(openApiSpec));

  // 3. Feature routes. Nested course routes are registered before /api/courses.
  app.use('/api/auth', authRouter);
  app.use('/api/dashboard', dashboardRouter);
  app.use('/api/students', studentsRouter);
  app.use('/api/teachers', teachersRouter);
  app.use('/api/courses/:courseId/enrollments', enrollmentsRouter);
  app.use('/api/courses/:courseId/attendance', attendanceRouter);
  app.use('/api/courses/:courseId/grades', gradesRouter);
  app.use('/api/courses', coursesRouter);

  // 4. Nothing matched -> 404. Anything threw -> errorHandler. These must come last.
  app.use(notFound);
  app.use(errorHandler);

  return app;
}
