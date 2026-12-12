// Form validation for the student dialog. Mirrors the API's rules so most mistakes
// are caught before the request is sent; the API still validates everything.
import { z } from 'zod';
import type { StudentPayload } from './api';

const baseSchema = z.object({
  name: z.string().trim().min(2, 'At least 2 characters'),
  email: z.email('Enter a valid email'),
  password: z.string(),
  rollNumber: z.string().trim().min(1, 'Required'),
  dateOfBirth: z.string(), // '' or YYYY-MM-DD from <input type="date">
  phone: z.string().trim().max(30, 'Too long'),
  guardianName: z.string().trim().max(100, 'Too long'),
  yearOfStudy: z.number({ error: 'Required' }).int().min(1, '1 to 6').max(6, '1 to 6'),
});

export const createStudentFormSchema = baseSchema.extend({
  password: z.string().min(8, 'At least 8 characters'),
});

// When editing, an empty password means "keep the current one".
export const editStudentFormSchema = baseSchema.extend({
  password: z.union([z.literal(''), z.string().min(8, 'At least 8 characters')]),
});

export type StudentFormValues = z.infer<typeof baseSchema>;

export const emptyStudentForm: StudentFormValues = {
  name: '',
  email: '',
  password: '',
  rollNumber: '',
  dateOfBirth: '',
  phone: '',
  guardianName: '',
  yearOfStudy: 1,
};

// Form values -> API body. Empty optional fields become null (edit) or are left out (create).
export function toStudentPayload(values: StudentFormValues, mode: 'create' | 'edit'): StudentPayload {
  const empty = mode === 'edit' ? null : undefined;
  return {
    name: values.name,
    email: values.email,
    rollNumber: values.rollNumber,
    yearOfStudy: values.yearOfStudy,
    dateOfBirth: values.dateOfBirth || empty,
    phone: values.phone || empty,
    guardianName: values.guardianName || empty,
    password: values.password || undefined,
  };
}
