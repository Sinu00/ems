import { z } from 'zod';
import type { TeacherPayload } from './api';

const baseSchema = z.object({
  name: z.string().trim().min(2, 'At least 2 characters'),
  email: z.email('Enter a valid email'),
  password: z.string(),
  employeeId: z.string().trim().min(1, 'Required'),
  department: z.string().trim().min(1, 'Required'),
  phone: z.string().trim().max(30, 'Too long'),
});

export const createTeacherFormSchema = baseSchema.extend({
  password: z.string().min(8, 'At least 8 characters'),
});

export const editTeacherFormSchema = baseSchema.extend({
  password: z.union([z.literal(''), z.string().min(8, 'At least 8 characters')]),
});

export type TeacherFormValues = z.infer<typeof baseSchema>;

export const emptyTeacherForm: TeacherFormValues = {
  name: '',
  email: '',
  password: '',
  employeeId: '',
  department: '',
  phone: '',
};

export function toTeacherPayload(values: TeacherFormValues, mode: 'create' | 'edit'): TeacherPayload {
  return {
    name: values.name,
    email: values.email,
    employeeId: values.employeeId,
    department: values.department,
    phone: values.phone || (mode === 'edit' ? null : undefined),
    password: values.password || undefined,
  };
}
