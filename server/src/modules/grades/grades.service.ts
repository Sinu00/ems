// Gradebook: one score per student per assessment.
import { prisma } from '../../lib/prisma';
import { ApiError } from '../../utils/ApiError';
import { percentage } from '../../utils/stats';
import { assertTeachesCourse, type CurrentUser } from '../courses/courses.service';
import type { SaveGradesInput } from './grades.schema';

// Students × assessments.
export async function getGradebook(user: CurrentUser, courseId: string) {
  await assertTeachesCourse(user, courseId);

  const enrollments = await prisma.enrollment.findMany({
    where: { courseId },
    include: { student: { include: { user: true } }, grades: true },
    orderBy: { student: { user: { name: 'asc' } } },
  });

  const assessmentNames = new Set<string>();
  for (const enrollment of enrollments) {
    for (const grade of enrollment.grades) assessmentNames.add(grade.assessment);
  }

  return {
    assessments: [...assessmentNames].sort(),
    students: enrollments.map((enrollment) => ({
      studentId: enrollment.student.id,
      name: enrollment.student.user.name,
      rollNumber: enrollment.student.rollNumber,
      grades: enrollment.grades.map((grade) => ({
        assessment: grade.assessment,
        score: Number(grade.score),
        maxScore: Number(grade.maxScore),
        percentage: percentage(Number(grade.score), Number(grade.maxScore)),
      })),
    })),
  };
}

// Saves one assessment for several students. Saving again updates the existing scores.
export async function save(user: CurrentUser, courseId: string, input: SaveGradesInput) {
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

  await prisma.$transaction(
    input.records.map((record) => {
      const enrollmentId = enrollmentIdByStudent.get(record.studentId)!;
      return prisma.grade.upsert({
        where: { enrollmentId_assessment: { enrollmentId, assessment: input.assessment } },
        create: { enrollmentId, assessment: input.assessment, score: record.score, maxScore: input.maxScore },
        update: { score: record.score, maxScore: input.maxScore },
      });
    }),
  );

  return { saved: input.records.length };
}
