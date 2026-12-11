// Mounted at /api/courses/:courseId/grades
import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate';
import { requireRole } from '../../middleware/requireRole';
import { validate } from '../../middleware/validate';
import { courseIdParamSchema } from '../../utils/common.schema';
import { saveGradesSchema } from './grades.schema';
import * as gradesController from './grades.controller';

export const gradesRouter = Router({ mergeParams: true });

// Only teachers; the service also checks the teacher owns this course.
gradesRouter.use(authenticate, requireRole('TEACHER'));

gradesRouter.get('/', validate({ params: courseIdParamSchema }), gradesController.getGradebook);
gradesRouter.put('/', validate({ params: courseIdParamSchema, body: saveGradesSchema }), gradesController.save);
