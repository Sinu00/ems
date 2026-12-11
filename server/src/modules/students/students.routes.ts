import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate';
import { requireRole } from '../../middleware/requireRole';
import { validate } from '../../middleware/validate';
import { idParamSchema } from '../../utils/common.schema';
import { createStudentSchema, studentListQuerySchema, updateStudentSchema } from './students.schema';
import * as studentsController from './students.controller';

export const studentsRouter = Router();

studentsRouter.use(authenticate);

// The logged-in student's own data. Declared before '/:id' so "me" is not read as an id.
studentsRouter.get('/me/courses', requireRole('STUDENT'), studentsController.myCourses);
studentsRouter.get('/me/attendance', requireRole('STUDENT'), studentsController.myAttendance);
studentsRouter.get('/me/grades', requireRole('STUDENT'), studentsController.myGrades);

// Admin CRUD
studentsRouter.get('/', requireRole('ADMIN'), validate({ query: studentListQuerySchema }), studentsController.list);
studentsRouter.post('/', requireRole('ADMIN'), validate({ body: createStudentSchema }), studentsController.create);
studentsRouter.get('/:id', requireRole('ADMIN'), validate({ params: idParamSchema }), studentsController.getById);
studentsRouter.patch(
  '/:id',
  requireRole('ADMIN'),
  validate({ params: idParamSchema, body: updateStudentSchema }),
  studentsController.update,
);
studentsRouter.delete('/:id', requireRole('ADMIN'), validate({ params: idParamSchema }), studentsController.remove);
