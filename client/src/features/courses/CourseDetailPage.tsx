// Admin: one course. Course facts, the roster, and enroll / remove students.
import { useState } from 'react';
import { Link, useParams } from 'react-router';
import { toast } from 'sonner';
import { ArrowLeft, Pencil, UserMinus, UserPlus, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { EmptyState } from '@/components/EmptyState';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { formatDate, getErrorMessage } from '@/lib/utils';
import type { RosterEntry } from '@/lib/types';
import { useCourse, useRoster, useUnenrollStudent } from './api';
import { CourseFormDialog } from './CourseFormDialog';
import { EnrollDialog } from './EnrollDialog';

export function CourseDetailPage() {
  const { id } = useParams<{ id: string }>();
  const courseId = id!;
  const { data: course, isLoading, isError } = useCourse(courseId);
  const { data: roster, isLoading: rosterLoading } = useRoster(courseId);
  const unenroll = useUnenrollStudent(courseId);

  const [editOpen, setEditOpen] = useState(false);
  const [enrollOpen, setEnrollOpen] = useState(false);
  const [removing, setRemoving] = useState<RosterEntry | null>(null);

  async function confirmRemove() {
    if (!removing) return;
    try {
      await unenroll.mutateAsync(removing.studentId);
      toast.success(`${removing.name} removed from ${course?.code}`);
      setRemoving(null);
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  }

  if (isError) {
    return (
      <EmptyState
        title="Course not found"
        description="It may have been deleted."
        action={
          <Button asChild variant="outline">
            <Link to="/admin/courses">Back to courses</Link>
          </Button>
        }
      />
    );
  }

  return (
    <>
      <Link
        to="/admin/courses"
        className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-3.5" /> Courses
      </Link>

      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        {isLoading || !course ? (
          <div className="space-y-2">
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-7 w-72" />
          </div>
        ) : (
          <div className="space-y-1">
            <p className="font-mono text-xs text-muted-foreground">{course.code}</p>
            <h1 className="text-xl font-semibold tracking-tight">{course.title}</h1>
            <p className="text-sm text-muted-foreground">
              {course.teacher ? `Taught by ${course.teacher.name}` : 'No teacher assigned'} · {course.credits} credits ·{' '}
              {course.studentCount} students
            </p>
          </div>
        )}
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setEditOpen(true)} disabled={!course}>
            <Pencil /> Edit
          </Button>
          <Button onClick={() => setEnrollOpen(true)} disabled={!course}>
            <UserPlus /> Enroll student
          </Button>
        </div>
      </div>

      {course?.description && <p className="mb-6 max-w-2xl text-sm text-muted-foreground">{course.description}</p>}

      <section aria-labelledby="roster-heading" className="space-y-3">
        <h2 id="roster-heading" className="text-sm font-medium">
          Roster
        </h2>

        {rosterLoading ? (
          <Skeleton className="h-40 w-full" />
        ) : roster?.length === 0 ? (
          <EmptyState
            icon={Users}
            title="Nobody is enrolled yet"
            action={
              <Button size="sm" variant="outline" onClick={() => setEnrollOpen(true)}>
                <UserPlus /> Enroll student
              </Button>
            }
          />
        ) : (
          <div className="overflow-hidden rounded-3xl border bg-card shadow-card">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead>Student</TableHead>
                  <TableHead>Roll no.</TableHead>
                  <TableHead>Year</TableHead>
                  <TableHead>Enrolled</TableHead>
                  <TableHead>
                    <span className="sr-only">Actions</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {roster?.map((entry) => (
                  <TableRow key={entry.enrollmentId}>
                    <TableCell>
                      <div className="font-medium">{entry.name}</div>
                      <div className="text-xs text-muted-foreground">{entry.email}</div>
                    </TableCell>
                    <TableCell className="font-mono text-xs">{entry.rollNumber}</TableCell>
                    <TableCell>{entry.yearOfStudy}</TableCell>
                    <TableCell className="text-muted-foreground">{formatDate(entry.enrolledAt)}</TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-muted-foreground"
                        onClick={() => setRemoving(entry)}
                        aria-label={`Remove ${entry.name}`}
                      >
                        <UserMinus /> Remove
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </section>

      <CourseFormDialog open={editOpen} onOpenChange={setEditOpen} course={course} />
      {course && (
        <EnrollDialog
          open={enrollOpen}
          onOpenChange={setEnrollOpen}
          courseId={course.id}
          courseCode={course.code}
          enrolledStudentIds={new Set(roster?.map((entry) => entry.studentId))}
        />
      )}
      <ConfirmDialog
        open={!!removing}
        onOpenChange={(open) => !open && setRemoving(null)}
        title={`Remove ${removing?.name ?? 'student'} from ${course?.code ?? 'this course'}?`}
        description="Their attendance and grades for this course are deleted too."
        confirmLabel="Remove"
        pending={unenroll.isPending}
        onConfirm={confirmRemove}
      />
    </>
  );
}
