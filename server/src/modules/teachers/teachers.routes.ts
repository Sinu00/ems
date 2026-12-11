import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate';
import { requireRole } from '../../middleware/requireRole';
import { validate } from '../../middleware/validate';
import { idParamSchema } from '../../utils/common.schema';
import { createTeacherSchema, teacherListQuerySchema, updateTeacherSchema } from './teachers.schema';
import * as teachersController from './teachers.controller';

export const teachersRouter = Router();

teachersRouter.use(authenticate);

// Declared before '/:id' so "me" is not read as an id.
teachersRouter.get('/me/courses', requireRole('TEACHER'), teachersController.myCourses);

teachersRouter.get('/', requireRole('ADMIN'), validate({ query: teacherListQuerySchema }), teachersController.list);
teachersRouter.post('/', requireRole('ADMIN'), validate({ body: createTeacherSchema }), teachersController.create);
teachersRouter.get('/:id', requireRole('ADMIN'), validate({ params: idParamSchema }), teachersController.getById);
teachersRouter.patch(
  '/:id',
  requireRole('ADMIN'),
  validate({ params: idParamSchema, body: updateTeacherSchema }),
  teachersController.update,
);
teachersRouter.delete('/:id', requireRole('ADMIN'), validate({ params: idParamSchema }), teachersController.remove);
