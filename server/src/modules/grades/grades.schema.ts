import { z } from 'zod';

export const saveGradesSchema = z
  .object({
    assessment: z.string().trim().min(1, 'Assessment name is required').max(100),
    maxScore: z.number().positive('Max score must be greater than 0').max(1000),
    records: z
      .array(
        z.object({
          studentId: z.uuid('Invalid student id'),
          score: z.number().min(0, 'Score cannot be negative'),
        }),
      )
      .min(1, 'At least one record is required'),
  })
  .refine((body) => body.records.every((r) => r.score <= body.maxScore), {
    message: 'A score cannot be higher than the max score',
    path: ['records'],
  })
  .refine((body) => new Set(body.records.map((r) => r.studentId)).size === body.records.length, {
    message: 'Each student can appear only once',
    path: ['records'],
  });

export type SaveGradesInput = z.infer<typeof saveGradesSchema>;
