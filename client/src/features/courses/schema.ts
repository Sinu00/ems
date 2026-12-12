import { z } from 'zod';
import type { CoursePayload } from './api';

// Radix Select can't use an empty string as a value, so "no teacher" is 'none'.
export const NO_TEACHER = 'none';

export const courseFormSchema = z.object({
  code: z
    .string()
    .trim()
    .min(2, 'At least 2 characters')
    .max(20, 'At most 20 characters'),
  title: z.string().trim().min(2, 'At least 2 characters').max(150, 'Too long'),
  credits: z.number({ error: 'Required' }).int('Whole number').min(1, '1 to 10').max(10, '1 to 10'),
  teacherId: z.string(),
  description: z.string().trim().max(2000, 'Too long'),
});

export type CourseFormValues = z.infer<typeof courseFormSchema>;

export const emptyCourseForm: CourseFormValues = {
  code: '',
  title: '',
  credits: 3,
  teacherId: NO_TEACHER,
  description: '',
};

// Form values -> API body. An empty description is left out when creating and cleared (null) when editing.
export function toCoursePayload(values: CourseFormValues, mode: 'create' | 'edit'): CoursePayload {
  return {
    code: values.code.toUpperCase(),
    title: values.title,
    credits: values.credits,
    teacherId: values.teacherId === NO_TEACHER ? null : values.teacherId,
    description: values.description || (mode === 'edit' ? null : undefined),
  };
}
