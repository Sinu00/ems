import type { Request, Response } from 'express';
import * as studentsService from './students.service';
import { buildMeta } from '../../utils/pagination';
import type { StudentListQuery } from './students.schema';

export async function list(req: Request, res: Response) {
  const query = req.query as unknown as StudentListQuery;
  const { students, total } = await studentsService.list(query);
  res.json({ data: students, meta: buildMeta(query, total) });
}

export async function create(req: Request, res: Response) {
  const student = await studentsService.create(req.body);
  res.status(201).json({ data: student });
}

export async function getById(req: Request, res: Response) {
  const student = await studentsService.getById(req.params.id as string);
  res.json({ data: student });
}

export async function update(req: Request, res: Response) {
  const student = await studentsService.update(req.params.id as string, req.body);
  res.json({ data: student });
}

export async function remove(req: Request, res: Response) {
  await studentsService.remove(req.params.id as string);
  res.status(204).send();
}

export async function myCourses(req: Request, res: Response) {
  res.json({ data: await studentsService.getMyCourses(req.user!.id) });
}

export async function myAttendance(req: Request, res: Response) {
  res.json({ data: await studentsService.getMyAttendance(req.user!.id) });
}

export async function myGrades(req: Request, res: Response) {
  res.json({ data: await studentsService.getMyGrades(req.user!.id) });
}
