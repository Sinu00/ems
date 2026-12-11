// Mounted at /api/courses/:courseId/enrollments
import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate';
import { requireRole } from '../../middleware/requireRole';
import { validate } from '../../middleware/validate';
import { enrollParamsSchema, enrollSchema, unenrollParamsSchema } from './enrollments.schema';
import * as enrollmentsController from './enrollments.controller';

// mergeParams lets this router see :courseId from the parent path.
export const enrollmentsRouter = Router({ mergeParams: true });

enrollmentsRouter.use(authenticate, requireRole('ADMIN'));

enrollmentsRouter.post('/', validate({ params: enrollParamsSchema, body: enrollSchema }), enrollmentsController.enroll);
enrollmentsRouter.delete('/:studentId', validate({ params: unenrollParamsSchema }), enrollmentsController.unenroll);
