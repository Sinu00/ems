// Business logic for courses, plus the "who may see / manage this course" checks
// that the enrollments, attendance and grades modules reuse.
import { Prisma } from '@prisma/client';
import { prisma } from '../../lib/prisma';
import { ApiError } from '../../utils/ApiError';
import { toSkipTake } from '../../utils/pagination';
import type { CourseListQuery, CreateCourseInput, UpdateCourseInput } from './courses.schema';

export interface CurrentUser {
  id: string;
  role: 'ADMIN' | 'TEACHER' | 'STUDENT';
}

// ---------- Access checks ----------

async function findCourseOrThrow(courseId: string) {
  const course = await prisma.course.findUnique({ where: { id: courseId } });
  if (!course) {
    throw ApiError.notFound('Course not found');
  }
  return course;
}

async function isCourseTeacher(userId: string, teacherId: string | null) {
  if (!teacherId) return false;
  const teacher = await prisma.teacher.findUnique({ where: { userId }, select: { id: true } });
  return teacher?.id === teacherId;
}

// Admins, and the teacher assigned to the course, may view it.
export async function assertCanViewCourse(user: CurrentUser, courseId: string) {
  const course = await findCourseOrThrow(courseId);
  if (user.role === 'ADMIN') return course;
  if (user.role === 'TEACHER' && (await isCourseTeacher(user.id, course.teacherId))) return course;
  throw ApiError.forbidden('You do not teach this course');
}

// Only the teacher assigned to the course may take attendance or enter grades.
export async function assertTeachesCourse(user: CurrentUser, courseId: string) {
  const course = await findCourseOrThrow(courseId);
  if (user.role === 'TEACHER' && (await isCourseTeacher(user.id, course.teacherId))) return course;
  throw ApiError.forbidden('You do not teach this course');
}

// ---------- CRUD ----------

const courseInclude = {
  teacher: { include: { user: true } },
  _count: { select: { enrollments: true } },
} satisfies Prisma.CourseInclude;
type CourseWithTeacher = Prisma.CourseGetPayload<{ include: typeof courseInclude }>;

function toCourseDto(course: CourseWithTeacher) {
  return {
    id: course.id,
    code: course.code,
    title: course.title,
    description: course.description,
    credits: course.credits,
    teacher: course.teacher ? { id: course.teacher.id, name: course.teacher.user.name } : null,
    studentCount: course._count.enrollments,
    createdAt: course.createdAt,
  };
}

async function assertTeacherExists(teacherId: string | null | undefined) {
  if (!teacherId) return;
  const teacher = await prisma.teacher.findUnique({ where: { id: teacherId } });
  if (!teacher) {
    throw new ApiError(400, 'VALIDATION_ERROR', 'Invalid request', { teacherId: 'Teacher not found' });
  }
}

export async function list(query: CourseListQuery) {
  const where: Prisma.CourseWhereInput = query.search
    ? {
        OR: [
          { code: { contains: query.search, mode: 'insensitive' } },
          { title: { contains: query.search, mode: 'insensitive' } },
        ],
      }
    : {};

  const [courses, total] = await prisma.$transaction([
    prisma.course.findMany({
      where,
      include: courseInclude,
      orderBy: { [query.sortBy]: query.order },
      ...toSkipTake(query),
    }),
    prisma.course.count({ where }),
  ]);

  return { courses: courses.map(toCourseDto), total };
}

export async function create(input: CreateCourseInput) {
  await assertTeacherExists(input.teacherId);

  const course = await prisma.course.create({
    data: {
      code: input.code,
      title: input.title,
      description: input.description,
      credits: input.credits,
      teacherId: input.teacherId ?? null,
    },
    include: courseInclude,
  });

  return toCourseDto(course);
}

export async function getById(user: CurrentUser, id: string) {
  await assertCanViewCourse(user, id);
  const course = await prisma.course.findUniqueOrThrow({ where: { id }, include: courseInclude });
  return toCourseDto(course);
}

export async function update(id: string, input: UpdateCourseInput) {
  await findCourseOrThrow(id);
  await assertTeacherExists(input.teacherId);

  const course = await prisma.course.update({
    where: { id },
    data: {
      code: input.code,
      title: input.title,
      description: input.description,
      credits: input.credits,
      teacherId: input.teacherId,
    },
    include: courseInclude,
  });

  return toCourseDto(course);
}

export async function remove(id: string) {
  await findCourseOrThrow(id);
  // Cascades to enrollments, attendance and grades.
  await prisma.course.delete({ where: { id } });
}

export async function getRoster(user: CurrentUser, courseId: string) {
  await assertCanViewCourse(user, courseId);

  const enrollments = await prisma.enrollment.findMany({
    where: { courseId },
    include: { student: { include: { user: true } } },
    orderBy: { student: { user: { name: 'asc' } } },
  });

  return enrollments.map((enrollment) => ({
    enrollmentId: enrollment.id,
    studentId: enrollment.student.id,
    name: enrollment.student.user.name,
    email: enrollment.student.user.email,
    rollNumber: enrollment.student.rollNumber,
    yearOfStudy: enrollment.student.yearOfStudy,
    enrolledAt: enrollment.enrolledAt,
  }));
}
