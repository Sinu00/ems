import type { Request, Response } from 'express';
import * as attendanceService from './attendance.service';

export async function getSheet(req: Request, res: Response) {
  const sheet = await attendanceService.getSheet(req.user!, req.params.courseId as string, req.query.date as string);
  res.json({ data: sheet });
}

export async function mark(req: Request, res: Response) {
  const result = await attendanceService.mark(req.user!, req.params.courseId as string, req.body);
  res.json({ data: result });
}
