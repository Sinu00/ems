import { z } from 'zod';
import { dateOnlySchema } from '../../utils/common.schema';

export const attendanceQuerySchema = z.object({
  date: dateOnlySchema,
});

export const markAttendanceSchema = z
  .object({
    date: dateOnlySchema,
    records: z
      .array(
        z.object({
          studentId: z.uuid('Invalid student id'),
          status: z.enum(['PRESENT', 'ABSENT', 'LATE']),
        }),
      )
      .min(1, 'At least one record is required'),
  })
  .refine((body) => new Set(body.records.map((r) => r.studentId)).size === body.records.length, {
    message: 'Each student can appear only once',
    path: ['records'],
  });

export type MarkAttendanceInput = z.infer<typeof markAttendanceSchema>;
