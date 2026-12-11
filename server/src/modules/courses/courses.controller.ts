import type { Request, Response } from 'express';
import * as coursesService from './courses.service';
import { buildMeta } from '../../utils/pagination';
import type { CourseListQuery } from './courses.schema';

export async function list(req: Request, res: Response) {
  const query = req.query as unknown as CourseListQuery;
  const { courses, total } = await coursesService.list(query);
  res.json({ data: courses, meta: buildMeta(query, total) });
}

export async function create(req: Request, res: Response) {
  const course = await coursesService.create(req.body);
  res.status(201).json({ data: course });
}

export async function getById(req: Request, res: Response) {
  const course = await coursesService.getById(req.user!, req.params.id as string);
  res.json({ data: course });
}

export async function update(req: Request, res: Response) {
  const course = await coursesService.update(req.params.id as string, req.body);
  res.json({ data: course });
}

export async function remove(req: Request, res: Response) {
  await coursesService.remove(req.params.id as string);
  res.status(204).send();
}

export async function roster(req: Request, res: Response) {
  const students = await coursesService.getRoster(req.user!, req.params.id as string);
  res.json({ data: students });
}
