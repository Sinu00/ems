// Small Zod schemas reused by several modules.
import { z } from 'zod';

export const idParamSchema = z.object({
  id: z.uuid('Invalid id'),
});

export const courseIdParamSchema = z.object({
  courseId: z.uuid('Invalid course id'),
});

// "YYYY-MM-DD" that is also a real calendar date.
export const dateOnlySchema = z.iso.date('Date must be in YYYY-MM-DD format');
