// Business logic for teachers: admin CRUD plus the teacher's own course list.
import bcrypt from 'bcrypt';
import { Prisma } from '@prisma/client';
import { prisma } from '../../lib/prisma';
import { ApiError } from '../../utils/ApiError';
import { toSkipTake } from '../../utils/pagination';
import { average, percentage } from '../../utils/stats';
import type { CreateTeacherInput, TeacherListQuery, UpdateTeacherInput } from './teachers.schema';

const teacherWithUser = { user: true } satisfies Prisma.TeacherInclude;
type TeacherWithUser = Prisma.TeacherGetPayload<{ include: typeof teacherWithUser }>;

function toTeacherDto(teacher: TeacherWithUser) {
  return {
    id: teacher.id,
    userId: teacher.userId,
    name: teacher.user.name,
    email: teacher.user.email,
    employeeId: teacher.employeeId,
    department: teacher.department,
    phone: teacher.phone,
    createdAt: teacher.user.createdAt,
  };
}

function buildOrderBy(query: TeacherListQuery): Prisma.TeacherOrderByWithRelationInput {
  switch (query.sortBy) {
    case 'name':
      return { user: { name: query.order } };
    case 'email':
      return { user: { email: query.order } };
    case 'createdAt':
      return { user: { createdAt: query.order } };
    case 'employeeId':
      return { employeeId: query.order };
    case 'department':
      return { department: query.order };
  }
}

export async function list(query: TeacherListQuery) {
  const where: Prisma.TeacherWhereInput = query.search
    ? {
        OR: [
          { user: { name: { contains: query.search, mode: 'insensitive' } } },
          { user: { email: { contains: query.search, mode: 'insensitive' } } },
          { employeeId: { contains: query.search, mode: 'insensitive' } },
          { department: { contains: query.search, mode: 'insensitive' } },
        ],
      }
    : {};

  const [teachers, total] = await prisma.$transaction([
    prisma.teacher.findMany({ where, include: teacherWithUser, orderBy: buildOrderBy(query), ...toSkipTake(query) }),
    prisma.teacher.count({ where }),
  ]);

  return { teachers: teachers.map(toTeacherDto), total };
}

export async function create(input: CreateTeacherInput) {
  const passwordHash = await bcrypt.hash(input.password, 10);

  const teacher = await prisma.teacher.create({
    data: {
      employeeId: input.employeeId,
      department: input.department,
      phone: input.phone,
      user: {
        create: { name: input.name, email: input.email, passwordHash, role: 'TEACHER' },
      },
    },
    include: teacherWithUser,
  });

  return toTeacherDto(teacher);
}

export async function getById(id: string) {
  const teacher = await prisma.teacher.findUnique({
    where: { id },
    include: {
      user: true,
      courses: { include: { _count: { select: { enrollments: true } } }, orderBy: { code: 'asc' } },
    },
  });
  if (!teacher) {
    throw ApiError.notFound('Teacher not found');
  }

  return {
    ...toTeacherDto(teacher),
    courses: teacher.courses.map((course) => ({
      id: course.id,
      code: course.code,
      title: course.title,
      credits: course.credits,
      studentCount: course._count.enrollments,
    })),
  };
}

export async function update(id: string, input: UpdateTeacherInput) {
  const existing = await prisma.teacher.findUnique({ where: { id } });
  if (!existing) {
    throw ApiError.notFound('Teacher not found');
  }

  const passwordHash = input.password ? await bcrypt.hash(input.password, 10) : undefined;

  const teacher = await prisma.teacher.update({
    where: { id },
    data: {
      employeeId: input.employeeId,
      department: input.department,
      phone: input.phone,
      user: {
        update: { name: input.name, email: input.email, passwordHash },
      },
    },
    include: teacherWithUser,
  });

  return toTeacherDto(teacher);
}

export async function remove(id: string) {
  const teacher = await prisma.teacher.findUnique({ where: { id } });
  if (!teacher) {
    throw ApiError.notFound('Teacher not found');
  }

  // Deleting the User cascades to the Teacher profile; their courses become unassigned (teacherId = null).
  await prisma.user.delete({ where: { id: teacher.userId } });
}

// ---------- The logged-in teacher's own data ----------

export async function getMyCourses(userId: string) {
  const teacher = await prisma.teacher.findUnique({ where: { userId }, select: { id: true } });
  if (!teacher) {
    throw ApiError.notFound('Teacher profile not found');
  }

  const courses = await prisma.course.findMany({
    where: { teacherId: teacher.id },
    include: { _count: { select: { enrollments: true } } },
    orderBy: { code: 'asc' },
  });

  // All grades for these courses, so we can average them per course.
  const grades = await prisma.grade.findMany({
    where: { enrollment: { courseId: { in: courses.map((c) => c.id) } } },
    select: { score: true, maxScore: true, enrollment: { select: { courseId: true } } },
  });

  return courses.map((course) => {
    const coursePercentages = grades
      .filter((g) => g.enrollment.courseId === course.id)
      .map((g) => percentage(Number(g.score), Number(g.maxScore)) ?? 0);

    return {
      id: course.id,
      code: course.code,
      title: course.title,
      description: course.description,
      credits: course.credits,
      studentCount: course._count.enrollments,
      averageGrade: average(coursePercentages),
    };
  });
}
