// The students in one of the teacher's courses.
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { useRoster } from '@/features/courses/api';
import type { TeacherCourse } from '@/lib/types';

export function RosterDialog({ course, onClose }: { course: TeacherCourse | null; onClose: () => void }) {
  const { data: roster, isLoading } = useRoster(course?.id);

  return (
    <Dialog open={!!course} onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {course?.code} roster
          </DialogTitle>
          <DialogDescription>{roster ? `${roster.length} students, sorted by name` : ' '}</DialogDescription>
        </DialogHeader>
        {isLoading ? (
          <Skeleton className="h-48 w-full" />
        ) : (
          <ol className="divide-y rounded-2xl border text-sm">
            {roster?.map((entry, index) => (
              <li key={entry.enrollmentId} className="flex items-center gap-3 px-3 py-2">
                <span className="w-5 text-right text-xs text-muted-foreground tabular-nums">{index + 1}</span>
                <span className="font-medium">{entry.name}</span>
                <span className="ml-auto font-mono text-xs text-muted-foreground">{entry.rollNumber}</span>
              </li>
            ))}
          </ol>
        )}
      </DialogContent>
    </Dialog>
  );
}
