// Student home: two gauges (average grade, attendance), a plain-language summary of the term,
// and one row per enrolled course.
import { Link } from 'react-router';
import { BookOpen, Sparkles } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { PageHeader } from '@/components/PageHeader';
import { EmptyState } from '@/components/EmptyState';
import { ProgressBar } from '@/components/ProgressBar';
import { Figure, Panel, PanelHeader, RoundLink } from '@/components/Panel';
import { Gauge } from '@/components/charts/Gauge';
import { useAuth } from '@/context/AuthContext';
import { STANDING, standingOf } from '@/lib/status';
import { formatPercent } from '@/lib/utils';
import type { MyAttendance, MyCourse, MyGrades } from '@/lib/types';
import { useMyAttendance, useMyCourses, useMyGrades } from './api';

export function StudentOverviewPage() {
  const { user } = useAuth();
  const courses = useMyCourses();
  const attendance = useMyAttendance();
  const grades = useMyGrades();
  const loading = courses.isLoading || attendance.isLoading || grades.isLoading;

  const attendanceByCourse = new Map(attendance.data?.courses.map((c) => [c.courseId, c.percentage]));
  const averageByCourse = new Map(grades.data?.courses.map((c) => [c.courseId, c.averagePercentage]));

  return (
    <>
      <PageHeader title={`Hello, ${user?.name.split(' ')[0] ?? ''}`} description="Your courses this term." />

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        <GaugePanel
          title="Average grade"
          value={grades.data?.overallAverage ?? null}
          unit="/100"
          note="across all assessments"
          link={{ to: '/student/grades', label: 'Open grades' }}
          loading={loading}
        />
        <GaugePanel
          title="Attendance"
          value={attendance.data?.overallPercentage ?? null}
          unit="%"
          note="late counts as attended"
          link={{ to: '/student/attendance', label: 'Open attendance' }}
          loading={loading}
        />
        <div className="md:col-span-2 xl:col-span-1">
          <SummaryPanel courses={courses.data} attendance={attendance.data} grades={grades.data} loading={loading} />
        </div>
      </div>

      <section className="mt-8 space-y-3" aria-labelledby="courses-heading">
        <h2 id="courses-heading" className="text-[15px] text-foreground/80">
          Enrolled courses
        </h2>

        {loading ? (
          <Skeleton className="h-48 w-full" />
        ) : courses.data?.length === 0 ? (
          <EmptyState icon={BookOpen} title="You're not enrolled in any course yet" description="The office enrolls students. Ask them if this looks wrong." />
        ) : (
          <div className="overflow-hidden rounded-3xl border bg-card shadow-card">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="pl-6">Course</TableHead>
                  <TableHead className="hidden md:table-cell">Teacher</TableHead>
                  <TableHead className="hidden text-right md:table-cell">Credits</TableHead>
                  <TableHead className="sm:w-56">Attendance</TableHead>
                  <TableHead className="pr-6 text-right">Average</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {courses.data?.map((course) => {
                  const rate = attendanceByCourse.get(course.id) ?? null;
                  return (
                    <TableRow key={course.id}>
                      <TableCell className="pl-6 whitespace-normal">
                        <span className="mr-2 font-mono text-xs text-muted-foreground">{course.code}</span>
                        <span className="font-medium">{course.title}</span>
                      </TableCell>
                      <TableCell className="hidden text-muted-foreground md:table-cell">
                        {course.teacherName ?? 'Not assigned'}
                      </TableCell>
                      <TableCell className="hidden text-right tabular-nums md:table-cell">{course.credits}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <ProgressBar value={rate} className="hidden w-28 sm:block" />
                          <span className="text-xs tabular-nums">{formatPercent(rate)}</span>
                        </div>
                      </TableCell>
                      <TableCell className="pr-6 text-right font-medium tabular-nums">
                        {formatPercent(averageByCourse.get(course.id))}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}
      </section>
    </>
  );
}

function GaugePanel({
  title,
  value,
  unit,
  note,
  link,
  loading,
}: {
  title: string;
  value: number | null;
  unit: string;
  note: string;
  link: { to: string; label: string };
  loading: boolean;
}) {
  const standing = STANDING[standingOf(value)];
  return (
    <Panel className="min-h-[23rem]" aria-label={title}>
      <PanelHeader title={title} actions={<RoundLink to={link.to} label={link.label} />} />
      <div className="mt-3">
        {loading ? <Skeleton className="h-14 w-40" /> : <Figure value={value === null ? '—' : value.toFixed(1)} unit={unit} size="xl" />}
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-0">
        <Gauge value={loading ? null : value} />
        <p className="absolute inset-x-0 bottom-5 flex justify-center px-4 text-center text-sm text-foreground/80">
          {/* The card-coloured pill hides the gauge needle where it would cross the text. */}
          <span className="rounded-full bg-card px-3 py-1">
            {loading ? '\u00a0' : (
              <>
                <span className="text-foreground">{standing.label}</span> · {note}
              </>
            )}
          </span>
        </p>
      </div>
    </Panel>
  );
}

// A short written summary of the term, built from the student's own numbers.
function SummaryPanel({
  courses,
  attendance,
  grades,
  loading,
}: {
  courses: MyCourse[] | undefined;
  attendance: MyAttendance | undefined;
  grades: MyGrades | undefined;
  loading: boolean;
}) {
  const credits = courses?.reduce((sum, course) => sum + course.credits, 0) ?? 0;
  const best = [...(grades?.courses ?? [])]
    .filter((course) => course.averagePercentage !== null)
    .sort((a, b) => b.averagePercentage! - a.averagePercentage!)[0];
  const lowAttendance = (attendance?.courses ?? [])
    .filter((course) => course.percentage !== null && course.percentage < 75)
    .sort((a, b) => a.percentage! - b.percentage!)[0];

  return (
    <Panel raised className="h-full min-h-[23rem] gap-6" aria-labelledby="summary-title">
      <PanelHeader id="summary-title" icon={Sparkles} title="This term" />

      {loading ? (
        <div className="space-y-2">
          <Skeleton className="h-5 w-full" />
          <Skeleton className="h-5 w-4/5" />
          <Skeleton className="h-5 w-3/5" />
        </div>
      ) : (
        <p className="my-auto text-lg leading-relaxed text-foreground/80">
          You're taking{' '}
          <strong className="font-semibold text-foreground">
            {courses?.length ?? 0} {courses?.length === 1 ? 'course' : 'courses'}
          </strong>{' '}
          worth <strong className="font-semibold text-foreground">{credits} credits</strong>.{' '}
          {best && (
            <>
              Your strongest is{' '}
              <strong className="font-semibold text-foreground">
                {best.code} at {formatPercent(best.averagePercentage)}
              </strong>
              .{' '}
            </>
          )}
          {lowAttendance ? (
            <>
              Attendance in <strong className="font-semibold text-foreground">{lowAttendance.code}</strong> is{' '}
              {formatPercent(lowAttendance.percentage)}, below the 75% mark.
            </>
          ) : (
            'Attendance is on track in every course.'
          )}
        </p>
      )}

      {!!courses?.length && (
        <ul
          aria-label="Your courses"
          className="flex items-center gap-1.5 overflow-x-auto rounded-full border bg-card p-1.5 shadow-[inset_0_2px_6px_oklch(0_0_0/0.25)]"
        >
          {courses.map((course) => {
            const tone = STANDING[standingOf(attendance?.courses.find((c) => c.courseId === course.id)?.percentage)];
            return (
              <li key={course.id} className="shrink-0">
                <Link
                  to="/student/attendance"
                  title={`${course.code} · ${course.title}`}
                  className="relative flex size-12 items-center justify-center rounded-full bg-primary font-mono text-[10px] text-primary-foreground shadow-knob outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
                >
                  {course.code}
                  <span
                    aria-hidden
                    className={`absolute right-0.5 bottom-0.5 size-3 rounded-full ring-2 ring-card ${tone.fill}`}
                  />
                  <span className="sr-only">, attendance {tone.label.toLowerCase()}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </Panel>
  );
}
