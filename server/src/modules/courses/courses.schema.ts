import { z } from 'zod';
import { listQuerySchema, type ListQuery } from '../../utils/pagination';

export const COURSE_SORT_FIELDS = ['code', 'title', 'credits', 'createdAt'] as const;
export type CourseSortField = (typeof COURSE_SORT_FIELDS)[number];
export type CourseListQuery = ListQuery<CourseSortField>;

export const courseListQuerySchema = listQuerySchema(COURSE_SORT_FIELDS, 'code');

export const createCourseSchema = z.object({
  code: z.string().trim().toUpperCase().min(2, 'Code must be at least 2 characters').max(20),
  title: z.string().trim().min(2, 'Title must be at least 2 characters').max(150),
  description: z.string().trim().max(2000).optional(),
  credits: z.number().int().min(1).max(10),
  teacherId: z.uuid('Invalid teacher id').nullable().optional(),
});

// Send teacherId: null to unassign the teacher.
export const updateCourseSchema = createCourseSchema.partial().extend({
  description: z.string().trim().max(2000).nullable().optional(),
});

export type CreateCourseInput = z.infer<typeof createCourseSchema>;
export type UpdateCourseInput = z.infer<typeof updateCourseSchema>;
