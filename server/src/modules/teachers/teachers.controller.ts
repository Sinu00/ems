import type { Request, Response } from 'express';
import * as teachersService from './teachers.service';
import { buildMeta } from '../../utils/pagination';
import type { TeacherListQuery } from './teachers.schema';

export async function list(req: Request, res: Response) {
  const query = req.query as unknown as TeacherListQuery;
  const { teachers, total } = await teachersService.list(query);
  res.json({ data: teachers, meta: buildMeta(query, total) });
}

export async function create(req: Request, res: Response) {
  const teacher = await teachersService.create(req.body);
  res.status(201).json({ data: teacher });
}

export async function getById(req: Request, res: Response) {
  const teacher = await teachersService.getById(req.params.id as string);
  res.json({ data: teacher });
}

export async function update(req: Request, res: Response) {
  const teacher = await teachersService.update(req.params.id as string, req.body);
  res.json({ data: teacher });
}

export async function remove(req: Request, res: Response) {
  await teachersService.remove(req.params.id as string);
  res.status(204).send();
}

export async function myCourses(req: Request, res: Response) {
  res.json({ data: await teachersService.getMyCourses(req.user!.id) });
}
