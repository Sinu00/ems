import { z } from 'zod';
import { listQuerySchema, type ListQuery } from '../../utils/pagination';
import { dateOnlySchema } from '../../utils/common.schema';

export const STUDENT_SORT_FIELDS = ['name', 'email', 'rollNumber', 'yearOfStudy', 'createdAt'] as const;
export type StudentSortField = (typeof STUDENT_SORT_FIELDS)[number];
export type StudentListQuery = ListQuery<StudentSortField>;

export const studentListQuerySchema = listQuerySchema(STUDENT_SORT_FIELDS, 'name');

export const createStudentSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(100),
  email: z.email('Invalid email').trim().toLowerCase(),
  password: z.string().min(8, 'Password must be at least 8 characters').max(100),
  rollNumber: z.string().trim().min(1, 'Roll number is required').max(30),
  dateOfBirth: dateOnlySchema.optional(),
  phone: z.string().trim().max(30).optional(),
  guardianName: z.string().trim().max(100).optional(),
  yearOfStudy: z.number().int().min(1).max(6).default(1),
});

// Every field is optional on update; only the ones sent are changed.
export const updateStudentSchema = createStudentSchema.partial().extend({
  dateOfBirth: dateOnlySchema.nullable().optional(),
  phone: z.string().trim().max(30).nullable().optional(),
  guardianName: z.string().trim().max(100).nullable().optional(),
});

export type CreateStudentInput = z.infer<typeof createStudentSchema>;
export type UpdateStudentInput = z.infer<typeof updateStudentSchema>;
