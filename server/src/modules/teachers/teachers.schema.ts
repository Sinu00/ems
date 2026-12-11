import { z } from 'zod';
import { listQuerySchema, type ListQuery } from '../../utils/pagination';

export const TEACHER_SORT_FIELDS = ['name', 'email', 'employeeId', 'department', 'createdAt'] as const;
export type TeacherSortField = (typeof TEACHER_SORT_FIELDS)[number];
export type TeacherListQuery = ListQuery<TeacherSortField>;

export const teacherListQuerySchema = listQuerySchema(TEACHER_SORT_FIELDS, 'name');

export const createTeacherSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(100),
  email: z.email('Invalid email').trim().toLowerCase(),
  password: z.string().min(8, 'Password must be at least 8 characters').max(100),
  employeeId: z.string().trim().min(1, 'Employee ID is required').max(30),
  department: z.string().trim().min(1, 'Department is required').max(100),
  phone: z.string().trim().max(30).optional(),
});

export const updateTeacherSchema = createTeacherSchema.partial().extend({
  phone: z.string().trim().max(30).nullable().optional(),
});

export type CreateTeacherInput = z.infer<typeof createTeacherSchema>;
export type UpdateTeacherInput = z.infer<typeof updateTeacherSchema>;
