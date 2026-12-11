// Attendance sheets: one record per enrolled student per date.
import { prisma } from '../../lib/prisma';
import { ApiError } from '../../utils/ApiError';
import { parseDateOnly } from '../../utils/dates';
import { assertTeachesCourse, type CurrentUser } from '../courses/courses.service';
import type { MarkAttendanceInput } from './attendance.schema';

// The whole class for one date. status is null for students not marked yet.
export async function getSheet(user: CurrentUser, courseId: string, date: string) {
  await assertTeachesCourse(user, courseId);

  const enrollments = await prisma.enrollment.findMany({
    where: { courseId },
    include: {
      student: { include: { user: true } },
      attendance: { where: { date: parseDateOnly(date) } },
    },
    orderBy: { student: { user: { name: 'asc' } } },
  });

  return {
    date,
    records: enrollments.map((enrollment) => ({
      studentId: enrollment.student.id,
      name: enrollment.student.user.name,
      rollNumber: enrollment.student.rollNumber,
      status: enrollment.attendance[0]?.status ?? null,
    })),
  };
}

// Saves the sheet. Saving the same date again updates the rows instead of duplicating them.
export async function mark(user: CurrentUser, courseId: string, input: MarkAttendanceInput) {
  await assertTeachesCourse(user, courseId);

  const enrollments = await prisma.enrollment.findMany({
    where: { courseId, studentId: { in: input.records.map((r) => r.studentId) } },
    select: { id: true, studentId: true },
  });
  const enrollmentIdByStudent = new Map(enrollments.map((e) => [e.studentId, e.id]));

  const notEnrolled = input.records.filter((r) => !enrollmentIdByStudent.has(r.studentId));
  if (notEnrolled.length > 0) {
    throw ApiError.badRequest('Some students are not enrolled in this course', {
      studentIds: notEnrolled.map((r) => r.studentId),
    });
  }

  const date = parseDateOnly(input.date);

  // All rows are saved together or not at all.
  await prisma.$transaction(
    input.records.map((record) => {
      const enrollmentId = enrollmentIdByStudent.get(record.studentId)!;
      return prisma.attendance.upsert({
        where: { enrollmentId_date: { enrollmentId, date } },
        create: { enrollmentId, date, status: record.status },
        update: { status: record.status },
      });
    }),
  );

  return { saved: input.records.length };
}
