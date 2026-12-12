// Teacher home: one card per course they teach, with its numbers and the day-to-day actions.
import { useState } from 'react';
import { Link } from 'react-router';
import { BookOpen, CalendarCheck, NotebookPen, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { PageHeader } from '@/components/PageHeader';
import { EmptyState } from '@/components/EmptyState';
import { ProgressBar } from '@/components/ProgressBar';
import { Figure } from '@/components/Panel';
import { useAuth } from '@/context/AuthContext';
import { STANDING, standingOf } from '@/lib/status';
import type { TeacherCourse } from '@/lib/types';
import { useMyTeachingCourses } from './api';
import { RosterDialog } from './RosterDialog';

export function MyCoursesPage() {
  const { user } = useAuth();
  const { data: courses, isLoading } = useMyTeachingCourses();
  const [rosterCourse, setRosterCourse] = useState<TeacherCourse | null>(null);

  const totalStudents = courses?.reduce((sum, course) => sum + course.studentCount, 0) ?? 0;

  return (
    <>
      <PageHeader
        title="My courses"
        description={
          courses
            ? `${user?.name.split(' ')[0]}, you're teaching ${courses.length} ${courses.length === 1 ? 'course' : 'courses'} with ${totalStudents} students in total.`
            : undefined
        }
      />

      {isLoading && (
        <div className="grid gap-5 lg:grid-cols-2">
          <Skeleton className="h-80 w-full rounded-3xl" />
          <Skeleton className="h-80 w-full rounded-3xl" />
        </div>
      )}

      {courses?.length === 0 && (
        <EmptyState
          icon={BookOpen}
          title="No courses assigned to you"
          description="An admin assigns teachers to courses. Ask the office if this looks wrong."
        />
      )}

      <div className="grid gap-5 lg:grid-cols-2">
        {courses?.map((course) => (
          <CourseCard key={course.id} course={course} onRoster={() => setRosterCourse(course)} />
        ))}
      </div>

      <RosterDialog course={rosterCourse} onClose={() => setRosterCourse(null)} />
    </>
  );
}

function CourseCard({ course, onRoster }: { course: TeacherCourse; onRoster: () => void }) {
  const standing = STANDING[standingOf(course.averageGrade)];
  const headingId = `course-${course.id}`;

  return (
    <article
      aria-labelledby={headingId}
      className="flex flex-col gap-6 rounded-3xl border bg-card p-6 shadow-card"
    >
      <header className="flex items-start justify-between gap-4">
        <div className="min-w-0 space-y-1.5">
          <p className="font-mono text-xs text-muted-foreground">
            {course.code} · {course.credits} credits
          </p>
          <h2 id={headingId} className="text-lg leading-snug">
            {course.title}
          </h2>
          {course.description && <p className="line-clamp-2 text-sm text-muted-foreground">{course.description}</p>}
        </div>
        <button
          type="button"
          onClick={onRoster}
          aria-label="Roster"
          title="Roster"
          className="flex size-11 shrink-0 items-center justify-center rounded-full border bg-card-raised shadow-knob transition-transform outline-none hover:-translate-y-0.5 focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          <Users className="size-[18px]" />
        </button>
      </header>

      <dl className="grid grid-cols-2 gap-6">
        <div>
          <dt className="text-sm text-muted-foreground">Students</dt>
          <dd className="mt-2">
            <Figure value={course.studentCount} size="lg" />
          </dd>
        </div>
        <div>
          <dt className="text-sm text-muted-foreground">Class average</dt>
          <dd className="mt-2">
            <Figure value={course.averageGrade === null ? '—' : course.averageGrade.toFixed(1)} unit="/100" size="lg" />
          </dd>
          <dd className="mt-3 space-y-1.5">
            <ProgressBar value={course.averageGrade} />
            <span className="text-xs text-muted-foreground">{standing.label}</span>
          </dd>
        </div>
      </dl>

      <div className="mt-auto flex flex-wrap gap-2">
        <Button asChild>
          <Link to={`/teacher/courses/${course.id}/attendance`}>
            <CalendarCheck /> Take attendance
          </Link>
        </Button>
        <Button variant="outline" asChild>
          <Link to={`/teacher/courses/${course.id}/grades`}>
            <NotebookPen /> Gradebook
          </Link>
        </Button>
      </div>
    </article>
  );
}
