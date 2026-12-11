import type { Request, Response } from 'express';
import * as gradesService from './grades.service';

export async function getGradebook(req: Request, res: Response) {
  const gradebook = await gradesService.getGradebook(req.user!, req.params.courseId as string);
  res.json({ data: gradebook });
}

export async function save(req: Request, res: Response) {
  const result = await gradesService.save(req.user!, req.params.courseId as string, req.body);
  res.json({ data: result });
}
