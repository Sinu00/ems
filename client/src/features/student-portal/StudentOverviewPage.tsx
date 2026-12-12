// Student home: headline numbers and one row per enrolled course.
import { Link } from 'react-router';
import { BookOpen } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { PageHeader } from '@/components/PageHeader';
import { StatStrip } from '@/components/StatStrip';
import { EmptyState } from '@/components/EmptyState';
import { ProgressBar } from '@/components/ProgressBar';
import { useAuth } from '@/context/AuthContext';
import { formatPercent } from '@/lib/utils';
import { useMyAttendance, useMyCourses, useMyGrades } from './api';

export function StudentOverviewPage() {
  const { user } = useAuth();
  const courses = useMyCourses();
  const attendance = useMyAttendance();
  const grades = useMyGrades();
  const loading = courses.isLoading || attendance.isLoading || grades.isLoading;

  const totalCredits = courses.data?.reduce((sum, course) => sum + course.credits, 0) ?? 0;
  const attendanceByCourse = new Map(attendance.data?.courses.map((c) => [c.courseId, c.percentage]));
  const averageByCourse = new Map(grades.data?.courses.map((c) => [c.courseId, c.averagePercentage]));

  return (
    <>
      <PageHeader title={`Hello, ${user?.name.split(' ')[0] ?? ''}`} description="Your courses this term." />

      <StatStrip
        loading={loading}
        stats={[
          { label: 'Courses', value: courses.data?.length ?? 0, hint: `${totalCredits} credits` },
          {
            label: 'Attendance',
            value: formatPercent(attendance.data?.overallPercentage),
            hint: 'Late counts as attended',
          },
          { label: 'Average grade', value: formatPercent(grades.data?.overallAverage), hint: 'Across all assessments' },
        ]}
      />

      <section className="mt-8 space-y-3" aria-labelledby="courses-heading">
        <h2 id="courses-heading" className="text-sm font-medium">
          Enrolled courses
        </h2>

        {loading ? (
          <Skeleton className="h-48 w-full" />
        ) : courses.data?.length === 0 ? (
          <EmptyState icon={BookOpen} title="You're not enrolled in any course yet" description="The office enrolls students. Ask them if this looks wrong." />
        ) : (
          <div className="rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead>Course</TableHead>
                  <TableHead className="hidden md:table-cell">Teacher</TableHead>
                  <TableHead className="hidden text-right md:table-cell">Credits</TableHead>
                  <TableHead className="sm:w-48">Attendance</TableHead>
                  <TableHead className="text-right">Average</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {courses.data?.map((course) => {
                  const rate = attendanceByCourse.get(course.id) ?? null;
                  return (
                    <TableRow key={course.id}>
                      <TableCell className="whitespace-normal">
                        <span className="mr-2 font-mono text-xs text-muted-foreground">{course.code}</span>
                        <span className="font-medium">{course.title}</span>
                      </TableCell>
                      <TableCell className="hidden text-muted-foreground md:table-cell">
                        {course.teacherName ?? 'Not assigned'}
                      </TableCell>
                      <TableCell className="hidden text-right tabular-nums md:table-cell">{course.credits}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <ProgressBar value={rate} className="hidden w-24 sm:block" />
                          <span className="text-xs tabular-nums">{formatPercent(rate)}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right font-medium tabular-nums">
                        {formatPercent(averageByCourse.get(course.id))}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}

        <p className="text-xs text-muted-foreground">
          See your{' '}
          <Link to="/student/attendance" className="text-foreground underline decoration-border underline-offset-4 hover:decoration-foreground">
            attendance history
          </Link>{' '}
          and{' '}
          <Link to="/student/grades" className="text-foreground underline decoration-border underline-offset-4 hover:decoration-foreground">
            grades by assessment
          </Link>
          .
        </p>
      </section>
    </>
  );
}
