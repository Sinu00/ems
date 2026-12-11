// Numbers for the admin dashboard.
import { prisma } from '../../lib/prisma';
import { addDays, formatDateOnly, todayUtc } from '../../utils/dates';
import { percentage } from '../../utils/stats';

export async function getStats() {
  const [students, teachers, courses, enrollments] = await prisma.$transaction([
    prisma.student.count(),
    prisma.teacher.count(),
    prisma.course.count(),
    prisma.enrollment.count(),
  ]);

  // Bar chart: enrollments per course.
  const courseRows = await prisma.course.findMany({
    select: { id: true, code: true, title: true, _count: { select: { enrollments: true } } },
    orderBy: { code: 'asc' },
  });
  const enrollmentsPerCourse = courseRows.map((course) => ({
    courseId: course.id,
    code: course.code,
    title: course.title,
    enrollments: course._count.enrollments,
  }));

  // Line chart: attendance rate per day over the last 30 days (today included).
  const since = addDays(todayUtc(), -29);
  const counts = await prisma.attendance.groupBy({
    by: ['date', 'status'],
    where: { date: { gte: since } },
    _count: { _all: true },
    orderBy: { date: 'asc' },
  });

  const byDate = new Map<string, { present: number; late: number; absent: number }>();
  for (const row of counts) {
    const key = formatDateOnly(row.date);
    const day = byDate.get(key) ?? { present: 0, late: 0, absent: 0 };
    if (row.status === 'PRESENT') day.present += row._count._all;
    if (row.status === 'LATE') day.late += row._count._all;
    if (row.status === 'ABSENT') day.absent += row._count._all;
    byDate.set(key, day);
  }

  const attendanceTrend = [...byDate.entries()].map(([date, day]) => {
    const total = day.present + day.late + day.absent;
    return { date, ...day, total, rate: percentage(day.present + day.late, total) };
  });

  return {
    totals: { students, teachers, courses, activeEnrollments: enrollments },
    enrollmentsPerCourse,
    attendanceTrend,
  };
}
