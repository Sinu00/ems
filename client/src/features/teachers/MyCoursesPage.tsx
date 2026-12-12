// Teacher home: the courses they teach, each with its numbers and the day-to-day actions.
import { useState } from 'react';
import { Link } from 'react-router';
import { BookOpen, CalendarCheck, NotebookPen, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { PageHeader } from '@/components/PageHeader';
import { EmptyState } from '@/components/EmptyState';
import { useAuth } from '@/context/AuthContext';
import { formatPercent } from '@/lib/utils';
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
        <div className="space-y-3">
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-28 w-full" />
        </div>
      )}

      {courses?.length === 0 && (
        <EmptyState
          icon={BookOpen}
          title="No courses assigned to you"
          description="An admin assigns teachers to courses. Ask the office if this looks wrong."
        />
      )}

      <div className="divide-y rounded-lg border">
        {courses?.map((course) => (
          <article key={course.id} className="flex flex-col gap-4 p-5 md:flex-row md:items-center">
            <div className="min-w-0 flex-1 space-y-1">
              <p className="font-mono text-xs text-muted-foreground">{course.code}</p>
              <h2 className="font-medium">{course.title}</h2>
              {course.description && <p className="truncate text-sm text-muted-foreground">{course.description}</p>}
            </div>

            <dl className="flex gap-8 text-sm">
              <div>
                <dt className="text-xs text-muted-foreground">Students</dt>
                <dd className="font-medium tabular-nums">{course.studentCount}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Class average</dt>
                <dd className="font-medium tabular-nums">{formatPercent(course.averageGrade)}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Credits</dt>
                <dd className="font-medium tabular-nums">{course.credits}</dd>
              </div>
            </dl>

            <div className="flex flex-wrap gap-2">
              <Button variant="ghost" size="sm" onClick={() => setRosterCourse(course)}>
                <Users /> Roster
              </Button>
              <Button variant="outline" size="sm" asChild>
                <Link to={`/teacher/courses/${course.id}/grades`}>
                  <NotebookPen /> Gradebook
                </Link>
              </Button>
              <Button size="sm" asChild>
                <Link to={`/teacher/courses/${course.id}/attendance`}>
                  <CalendarCheck /> Take attendance
                </Link>
              </Button>
            </div>
          </article>
        ))}
      </div>

      <RosterDialog course={rosterCourse} onClose={() => setRosterCourse(null)} />
    </>
  );
}
