// Mounted at /api/courses/:courseId/attendance
import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate';
import { requireRole } from '../../middleware/requireRole';
import { validate } from '../../middleware/validate';
import { courseIdParamSchema } from '../../utils/common.schema';
import { attendanceQuerySchema, markAttendanceSchema } from './attendance.schema';
import * as attendanceController from './attendance.controller';

export const attendanceRouter = Router({ mergeParams: true });

// Only teachers; the service also checks the teacher owns this course.
attendanceRouter.use(authenticate, requireRole('TEACHER'));

attendanceRouter.get(
  '/',
  validate({ params: courseIdParamSchema, query: attendanceQuerySchema }),
  attendanceController.getSheet,
);
attendanceRouter.put(
  '/',
  validate({ params: courseIdParamSchema, body: markAttendanceSchema }),
  attendanceController.mark,
);
