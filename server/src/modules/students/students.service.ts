// Business logic for students: admin CRUD plus the student's own views.
import bcrypt from 'bcrypt';
import { Prisma } from '@prisma/client';
import { prisma } from '../../lib/prisma';
import { ApiError } from '../../utils/ApiError';
import { toSkipTake } from '../../utils/pagination';
import { formatDateOnly, parseDateOnly } from '../../utils/dates';
import { average, percentage } from '../../utils/stats';
import type { CreateStudentInput, StudentListQuery, UpdateStudentInput } from './students.schema';

const studentWithUser = { user: true } satisfies Prisma.StudentInclude;
type StudentWithUser = Prisma.StudentGetPayload<{ include: typeof studentWithUser }>;

// The shape the API returns for a student (a DTO).
function toStudentDto(student: StudentWithUser) {
  return {
    id: student.id,
    userId: student.userId,
    name: student.user.name,
    email: student.user.email,
    rollNumber: student.rollNumber,
    dateOfBirth: student.dateOfBirth ? formatDateOnly(student.dateOfBirth) : null,
    phone: student.phone,
    guardianName: student.guardianName,
    yearOfStudy: student.yearOfStudy,
    createdAt: student.user.createdAt,
  };
}

function buildOrderBy(query: StudentListQuery): Prisma.StudentOrderByWithRelationInput {
  switch (query.sortBy) {
    case 'name':
      return { user: { name: query.order } };
    case 'email':
      return { user: { email: query.order } };
    case 'createdAt':
      return { user: { createdAt: query.order } };
    case 'rollNumber':
      return { rollNumber: query.order };
    case 'yearOfStudy':
      return { yearOfStudy: query.order };
  }
}

export async function list(query: StudentListQuery) {
  const where: Prisma.StudentWhereInput = query.search
    ? {
        OR: [
          { user: { name: { contains: query.search, mode: 'insensitive' } } },
          { user: { email: { contains: query.search, mode: 'insensitive' } } },
          { rollNumber: { contains: query.search, mode: 'insensitive' } },
        ],
      }
    : {};

  const [students, total] = await prisma.$transaction([
    prisma.student.findMany({ where, include: studentWithUser, orderBy: buildOrderBy(query), ...toSkipTake(query) }),
    prisma.student.count({ where }),
  ]);

  return { students: students.map(toStudentDto), total };
}

export async function create(input: CreateStudentInput) {
  const passwordHash = await bcrypt.hash(input.password, 10);

  // Creates the login (User) and the Student profile in one statement.
  const student = await prisma.student.create({
    data: {
      rollNumber: input.rollNumber,
      dateOfBirth: input.dateOfBirth ? parseDateOnly(input.dateOfBirth) : null,
      phone: input.phone,
      guardianName: input.guardianName,
      yearOfStudy: input.yearOfStudy,
      user: {
        create: { name: input.name, email: input.email, passwordHash, role: 'STUDENT' },
      },
    },
    include: studentWithUser,
  });

  return toStudentDto(student);
}

export async function getById(id: string) {
  const student = await prisma.student.findUnique({
    where: { id },
    include: {
      user: true,
      enrollments: {
        include: { course: { include: { teacher: { include: { user: true } } } } },
        orderBy: { course: { code: 'asc' } },
      },
    },
  });
  if (!student) {
    throw ApiError.notFound('Student not found');
  }

  return {
    ...toStudentDto(student),
    enrollments: student.enrollments.map((enrollment) => ({
      enrollmentId: enrollment.id,
      enrolledAt: enrollment.enrolledAt,
      course: {
        id: enrollment.course.id,
        code: enrollment.course.code,
        title: enrollment.course.title,
        credits: enrollment.course.credits,
        teacherName: enrollment.course.teacher?.user.name ?? null,
      },
    })),
  };
}

export async function update(id: string, input: UpdateStudentInput) {
  const existing = await prisma.student.findUnique({ where: { id } });
  if (!existing) {
    throw ApiError.notFound('Student not found');
  }

  const passwordHash = input.password ? await bcrypt.hash(input.password, 10) : undefined;

  const student = await prisma.student.update({
    where: { id },
    data: {
      rollNumber: input.rollNumber,
      dateOfBirth:
        input.dateOfBirth === undefined ? undefined : input.dateOfBirth ? parseDateOnly(input.dateOfBirth) : null,
      phone: input.phone,
      guardianName: input.guardianName,
      yearOfStudy: input.yearOfStudy,
      user: {
        update: { name: input.name, email: input.email, passwordHash },
      },
    },
    include: studentWithUser,
  });

  return toStudentDto(student);
}

export async function remove(id: string) {
  const student = await prisma.student.findUnique({ where: { id } });
  if (!student) {
    throw ApiError.notFound('Student not found');
  }

  // Deleting the User cascades to the Student, their enrollments, attendance and grades.
  await prisma.user.delete({ where: { id: student.userId } });
}

// ---------- The logged-in student's own data ----------

async function getStudentIdForUser(userId: string) {
  const student = await prisma.student.findUnique({ where: { userId }, select: { id: true } });
  if (!student) {
    throw ApiError.notFound('Student profile not found');
  }
  return student.id;
}

export async function getMyCourses(userId: string) {
  const studentId = await getStudentIdForUser(userId);

  const enrollments = await prisma.enrollment.findMany({
    where: { studentId },
    include: { course: { include: { teacher: { include: { user: true } } } } },
    orderBy: { course: { code: 'asc' } },
  });

  return enrollments.map((enrollment) => ({
    id: enrollment.course.id,
    code: enrollment.course.code,
    title: enrollment.course.title,
    description: enrollment.course.description,
    credits: enrollment.course.credits,
    teacherName: enrollment.course.teacher?.user.name ?? null,
    enrolledAt: enrollment.enrolledAt,
  }));
}

export async function getMyAttendance(userId: string) {
  const studentId = await getStudentIdForUser(userId);

  const enrollments = await prisma.enrollment.findMany({
    where: { studentId },
    include: { course: true, attendance: { orderBy: { date: 'desc' } } },
    orderBy: { course: { code: 'asc' } },
  });

  let totalAll = 0;
  let attendedAll = 0;

  const courses = enrollments.map((enrollment) => {
    const records = enrollment.attendance;
    const present = records.filter((r) => r.status === 'PRESENT').length;
    const late = records.filter((r) => r.status === 'LATE').length;
    const absent = records.filter((r) => r.status === 'ABSENT').length;

    totalAll += records.length;
    attendedAll += present + late;

    return {
      courseId: enrollment.course.id,
      code: enrollment.course.code,
      title: enrollment.course.title,
      total: records.length,
      present,
      late,
      absent,
      // Late still counts as attended.
      percentage: percentage(present + late, records.length),
      history: records.map((r) => ({ date: formatDateOnly(r.date), status: r.status })),
    };
  });

  return { overallPercentage: percentage(attendedAll, totalAll), courses };
}

export async function getMyGrades(userId: string) {
  const studentId = await getStudentIdForUser(userId);

  const enrollments = await prisma.enrollment.findMany({
    where: { studentId },
    include: { course: true, grades: { orderBy: { assessment: 'asc' } } },
    orderBy: { course: { code: 'asc' } },
  });

  const allPercentages: number[] = [];

  const courses = enrollments.map((enrollment) => {
    const grades = enrollment.grades.map((grade) => {
      const score = Number(grade.score);
      const maxScore = Number(grade.maxScore);
      const pct = percentage(score, maxScore) ?? 0;
      allPercentages.push(pct);
      return { assessment: grade.assessment, score, maxScore, percentage: pct };
    });

    return {
      courseId: enrollment.course.id,
      code: enrollment.course.code,
      title: enrollment.course.title,
      credits: enrollment.course.credits,
      grades,
      averagePercentage: average(grades.map((g) => g.percentage)),
    };
  });

  // Overall average = mean of every assessment percentage across all courses.
  return { overallAverage: average(allPercentages), courses };
}
