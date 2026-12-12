// Read-only view of one teacher and the courses they teach.
import { Link } from 'react-router';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { DetailList } from '@/components/DetailList';
import { formatDate } from '@/lib/utils';
import { useTeacher } from './api';

export function TeacherDetailsDialog({ teacherId, onClose }: { teacherId: string | null; onClose: () => void }) {
  const { data: teacher, isLoading } = useTeacher(teacherId);

  return (
    <Dialog open={!!teacherId} onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{teacher?.name ?? 'Teacher'}</DialogTitle>
          <DialogDescription>{teacher?.email ?? ' '}</DialogDescription>
        </DialogHeader>

        {isLoading || !teacher ? (
          <div className="space-y-2">
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-4 w-1/2" />
          </div>
        ) : (
          <div className="space-y-6">
            <DetailList
              items={[
                { label: 'Employee ID', value: teacher.employeeId },
                { label: 'Department', value: teacher.department },
                { label: 'Phone', value: teacher.phone },
                { label: 'Added', value: formatDate(teacher.createdAt) },
              ]}
            />
            <div className="space-y-2">
              <h3 className="text-sm font-medium">Teaching {teacher.courses.length} courses</h3>
              {teacher.courses.length === 0 ? (
                <p className="text-sm text-muted-foreground">No courses assigned. Assign one from the Courses page.</p>
              ) : (
                <ul className="divide-y rounded-2xl border text-sm">
                  {teacher.courses.map((course) => (
                    <li key={course.id} className="flex items-center gap-3 px-3 py-2">
                      <span className="w-16 font-mono text-xs text-muted-foreground">{course.code}</span>
                      <Link to={`/admin/courses/${course.id}`} className="truncate hover:underline">
                        {course.title}
                      </Link>
                      <span className="ml-auto shrink-0 text-xs text-muted-foreground tabular-nums">
                        {course.studentCount} students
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
