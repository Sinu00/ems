// Read-only view of one student and the courses they are enrolled in.
import { Link } from 'react-router';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { DetailList } from '@/components/DetailList';
import { formatDate } from '@/lib/utils';
import { useStudent } from './api';

export function StudentDetailsDialog({ studentId, onClose }: { studentId: string | null; onClose: () => void }) {
  const { data: student, isLoading } = useStudent(studentId);

  return (
    <Dialog open={!!studentId} onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{student?.name ?? 'Student'}</DialogTitle>
          <DialogDescription>{student?.email ?? ' '}</DialogDescription>
        </DialogHeader>

        {isLoading || !student ? (
          <div className="space-y-2">
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-4 w-3/5" />
          </div>
        ) : (
          <div className="space-y-6">
            <DetailList
              items={[
                { label: 'Roll number', value: student.rollNumber },
                { label: 'Year of study', value: `Year ${student.yearOfStudy}` },
                { label: 'Date of birth', value: formatDate(student.dateOfBirth) },
                { label: 'Phone', value: student.phone },
                { label: 'Guardian', value: student.guardianName },
                { label: 'Added', value: formatDate(student.createdAt) },
              ]}
            />

            <div className="space-y-2">
              <h3 className="text-sm font-medium">Enrolled in {student.enrollments.length} courses</h3>
              {student.enrollments.length === 0 ? (
                <p className="text-sm text-muted-foreground">Not enrolled in any course yet.</p>
              ) : (
                <ul className="divide-y rounded-2xl border text-sm">
                  {student.enrollments.map((enrollment) => (
                    <li key={enrollment.enrollmentId} className="flex items-center gap-3 px-3 py-2">
                      <span className="w-16 font-mono text-xs text-muted-foreground">{enrollment.course.code}</span>
                      <Link to={`/admin/courses/${enrollment.course.id}`} className="truncate hover:underline">
                        {enrollment.course.title}
                      </Link>
                      <span className="ml-auto shrink-0 text-xs text-muted-foreground">
                        {enrollment.course.teacherName ?? 'No teacher'}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
