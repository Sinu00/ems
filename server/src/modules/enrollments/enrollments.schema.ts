import { z } from 'zod';

export const enrollParamsSchema = z.object({
  courseId: z.uuid('Invalid course id'),
});

export const unenrollParamsSchema = z.object({
  courseId: z.uuid('Invalid course id'),
  studentId: z.uuid('Invalid student id'),
});

export const enrollSchema = z.object({
  studentId: z.uuid('Invalid student id'),
});
