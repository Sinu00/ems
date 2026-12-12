// Search for a student and enroll them in the course.
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Check, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { getErrorMessage } from '@/lib/utils';
import { useStudents } from '@/features/students/api';
import { useEnrollStudent } from './api';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  courseId: string;
  courseCode: string;
  enrolledStudentIds: Set<string>;
}

export function EnrollDialog({ open, onOpenChange, courseId, courseCode, enrolledStudentIds }: Props) {
  const [searchText, setSearchText] = useState('');
  const [search, setSearch] = useState('');
  const enroll = useEnrollStudent(courseId);

  // Wait for a pause in typing before searching.
  useEffect(() => {
    const timer = setTimeout(() => setSearch(searchText), 250);
    return () => clearTimeout(timer);
  }, [searchText]);

  useEffect(() => {
    if (open) setSearchText('');
  }, [open]);

  const { data, isLoading } = useStudents({ page: 1, limit: 8, search, sortBy: 'name', order: 'asc' });

  async function handleEnroll(studentId: string, name: string) {
    try {
      await enroll.mutateAsync(studentId);
      toast.success(`${name} enrolled in ${courseCode}`);
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Enroll a student in {courseCode}</DialogTitle>
          <DialogDescription>Search by name, email or roll number.</DialogDescription>
        </DialogHeader>

        <div className="relative">
          <Search className="absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            autoFocus
            value={searchText}
            onChange={(event) => setSearchText(event.target.value)}
            placeholder="Start typing a name…"
            aria-label="Search students"
            className="pl-8"
          />
        </div>

        <ul className="divide-y rounded-2xl border" aria-label="Search results">
          {isLoading &&
            Array.from({ length: 4 }).map((_, index) => (
              <li key={index} className="px-3 py-2.5">
                <Skeleton className="h-4 w-1/2" />
              </li>
            ))}
          {!isLoading && data?.data.length === 0 && (
            <li className="px-3 py-6 text-center text-sm text-muted-foreground">No students match “{search}”.</li>
          )}
          {data?.data.map((student) => {
            const alreadyEnrolled = enrolledStudentIds.has(student.id);
            return (
              <li key={student.id} className="flex items-center gap-3 px-3 py-2 text-sm">
                <div className="min-w-0">
                  <div className="truncate font-medium">{student.name}</div>
                  <div className="truncate text-xs text-muted-foreground">
                    {student.rollNumber} · Year {student.yearOfStudy}
                  </div>
                </div>
                {alreadyEnrolled ? (
                  <span className="ml-auto flex items-center gap-1 text-xs text-muted-foreground">
                    <Check className="size-3.5" /> Enrolled
                  </span>
                ) : (
                  <Button
                    size="sm"
                    variant="outline"
                    className="ml-auto"
                    disabled={enroll.isPending}
                    onClick={() => handleEnroll(student.id, student.name)}
                  >
                    Enroll
                  </Button>
                )}
              </li>
            );
          })}
        </ul>
      </DialogContent>
    </Dialog>
  );
}
