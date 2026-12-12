// Teacher: mark the whole class for one date, then save in one go.
// Saving the same date again updates the existing records (the API upserts).
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import { toast } from 'sonner';
import { ArrowLeft, CheckCheck, Loader2, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { EmptyState } from '@/components/EmptyState';
import { cn, formatDate, getErrorMessage, todayIso } from '@/lib/utils';
import type { AttendanceStatus } from '@/lib/types';
import { useCourse } from '@/features/courses/api';
import { useAttendanceSheet, useSaveAttendance } from './api';

const STATUS_OPTIONS: { value: AttendanceStatus; label: string; activeClass: string }[] = [
  { value: 'PRESENT', label: 'Present', activeClass: 'bg-success text-success-foreground border-transparent hover:text-success-foreground' },
  { value: 'LATE', label: 'Late', activeClass: 'bg-warning text-warning-foreground border-transparent hover:text-warning-foreground' },
  { value: 'ABSENT', label: 'Absent', activeClass: 'bg-destructive text-destructive-foreground border-transparent hover:text-destructive-foreground' },
];

export function AttendancePage() {
  const { id } = useParams<{ id: string }>();
  const courseId = id!;
  const [date, setDate] = useState(todayIso());
  const { data: course } = useCourse(courseId);
  const { data: sheet, isLoading } = useAttendanceSheet(courseId, date);
  const save = useSaveAttendance(courseId);

  // Local edits: studentId -> status. Reset whenever a sheet (or another date) loads.
  const [statuses, setStatuses] = useState<Record<string, AttendanceStatus | null>>({});
  useEffect(() => {
    if (!sheet) return;
    setStatuses(Object.fromEntries(sheet.records.map((record) => [record.studentId, record.status])));
  }, [sheet]);

  const records = sheet?.records ?? [];
  const counts = { PRESENT: 0, LATE: 0, ABSENT: 0, unmarked: 0 };
  for (const record of records) {
    const status = statuses[record.studentId];
    if (status) counts[status]++;
    else counts.unmarked++;
  }
  const alreadySaved = records.some((record) => record.status !== null);
  const isDirty = records.some((record) => statuses[record.studentId] !== record.status);

  function markAll(status: AttendanceStatus) {
    setStatuses(Object.fromEntries(records.map((record) => [record.studentId, status])));
  }

  async function handleSave() {
    const toSave = records
      .filter((record) => statuses[record.studentId])
      .map((record) => ({ studentId: record.studentId, status: statuses[record.studentId]! }));
    try {
      const result = await save.mutateAsync({ date, records: toSave });
      toast.success(`Attendance saved for ${formatDate(date)} (${result.saved} students)`);
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  }

  return (
    <>
      <Link to="/teacher" className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-3.5" /> My courses
      </Link>

      <div className="mb-6 space-y-1">
        <p className="font-mono text-xs text-muted-foreground">{course?.code ?? ' '}</p>
        <h1 className="text-xl font-semibold tracking-tight">Attendance{course ? ` · ${course.title}` : ''}</h1>
      </div>

      <div className="mb-4 flex flex-wrap items-end gap-3 rounded-3xl border bg-card p-4 shadow-card">
        <div className="grid gap-1.5">
          <Label htmlFor="attendance-date">Date</Label>
          <Input
            id="attendance-date"
            type="date"
            value={date}
            max={todayIso()}
            onChange={(event) => event.target.value && setDate(event.target.value)}
            className="w-44 bg-background"
          />
        </div>
        <Button
          variant="outline"
          className="bg-background"
          onClick={() => markAll('PRESENT')}
          disabled={records.length === 0}
        >
          <CheckCheck /> Mark everyone present
        </Button>

        <div className="ml-auto flex flex-wrap items-center justify-end gap-x-4 gap-y-2">
          <div className="text-right text-xs text-muted-foreground tabular-nums" aria-live="polite">
            <div>
              {counts.PRESENT} present · {counts.LATE} late · {counts.ABSENT} absent
              {counts.unmarked > 0 && <span className="text-foreground"> · {counts.unmarked} not marked</span>}
            </div>
            <div>
              {isDirty
                ? 'Unsaved changes'
                : alreadySaved
                  ? `Saved for ${formatDate(date)}`
                  : 'Nothing saved for this date yet'}
            </div>
          </div>
          <Button onClick={handleSave} disabled={!isDirty || save.isPending || counts.unmarked === records.length}>
            {save.isPending && <Loader2 className="animate-spin" />}
            Save attendance
          </Button>
        </div>
      </div>

      {isLoading ? (
        <Skeleton className="h-64 w-full" />
      ) : records.length === 0 ? (
        <EmptyState icon={Users} title="No students in this course yet" />
      ) : (
        <div className="overflow-hidden rounded-3xl border bg-card shadow-card">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead>Student</TableHead>
                <TableHead>Roll no.</TableHead>
                <TableHead className="text-right">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {records.map((record) => (
                <TableRow key={record.studentId}>
                  <TableCell className="font-medium">{record.name}</TableCell>
                  <TableCell className="font-mono text-xs text-muted-foreground">{record.rollNumber}</TableCell>
                  <TableCell>
                    <div role="radiogroup" aria-label={`Status for ${record.name}`} className="flex justify-end gap-1">
                      {STATUS_OPTIONS.map((option) => {
                        const active = statuses[record.studentId] === option.value;
                        return (
                          <button
                            key={option.value}
                            type="button"
                            role="radio"
                            aria-checked={active}
                            onClick={() => setStatuses((current) => ({ ...current, [record.studentId]: option.value }))}
                            className={cn(
                              'h-7 rounded-full border px-3 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground',
                              active && option.activeClass,
                            )}
                          >
                            {option.label}
                          </button>
                        );
                      })}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </>
  );
}
