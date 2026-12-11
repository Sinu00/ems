import { prisma } from '../../lib/prisma';
import { ApiError } from '../../utils/ApiError';

export async function enroll(courseId: string, studentId: string) {
  const course = await prisma.course.findUnique({ where: { id: courseId } });
  if (!course) {
    throw ApiError.notFound('Course not found');
  }

  const student = await prisma.student.findUnique({ where: { id: studentId } });
  if (!student) {
    throw ApiError.notFound('Student not found');
  }

  const existing = await prisma.enrollment.findUnique({
    where: { studentId_courseId: { studentId, courseId } },
  });
  if (existing) {
    throw ApiError.conflict('Student is already enrolled in this course');
  }

  // The unique (studentId, courseId) constraint is the real guarantee; the check above
  // just gives a friendlier message. A race between two requests still ends in a 409.
  return prisma.enrollment.create({ data: { courseId, studentId } });
}

export async function unenroll(courseId: string, studentId: string) {
  const enrollment = await prisma.enrollment.findUnique({
    where: { studentId_courseId: { studentId, courseId } },
  });
  if (!enrollment) {
    throw ApiError.notFound('Student is not enrolled in this course');
  }

  // Cascades to this enrollment's attendance and grades.
  await prisma.enrollment.delete({ where: { id: enrollment.id } });
}
