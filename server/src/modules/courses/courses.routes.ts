import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate';
import { requireRole } from '../../middleware/requireRole';
import { validate } from '../../middleware/validate';
import { idParamSchema } from '../../utils/common.schema';
import { courseListQuerySchema, createCourseSchema, updateCourseSchema } from './courses.schema';
import * as coursesController from './courses.controller';

export const coursesRouter = Router();

coursesRouter.use(authenticate);

coursesRouter.get('/', requireRole('ADMIN'), validate({ query: courseListQuerySchema }), coursesController.list);
coursesRouter.post('/', requireRole('ADMIN'), validate({ body: createCourseSchema }), coursesController.create);

// Admin or the course's own teacher (the ownership check is in the service).
coursesRouter.get(
  '/:id',
  requireRole('ADMIN', 'TEACHER'),
  validate({ params: idParamSchema }),
  coursesController.getById,
);
coursesRouter.get(
  '/:id/students',
  requireRole('ADMIN', 'TEACHER'),
  validate({ params: idParamSchema }),
  coursesController.roster,
);

coursesRouter.patch(
  '/:id',
  requireRole('ADMIN'),
  validate({ params: idParamSchema, body: updateCourseSchema }),
  coursesController.update,
);
coursesRouter.delete('/:id', requireRole('ADMIN'), validate({ params: idParamSchema }), coursesController.remove);
