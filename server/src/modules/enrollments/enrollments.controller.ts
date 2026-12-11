import type { Request, Response } from 'express';
import * as enrollmentsService from './enrollments.service';

export async function enroll(req: Request, res: Response) {
  const enrollment = await enrollmentsService.enroll(req.params.courseId as string, req.body.studentId);
  res.status(201).json({ data: enrollment });
}

export async function unenroll(req: Request, res: Response) {
  await enrollmentsService.unenroll(req.params.courseId as string, req.params.studentId as string);
  res.status(204).send();
}
