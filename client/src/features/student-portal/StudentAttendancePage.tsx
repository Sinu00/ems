// Student: attendance rate per course, then the full history (filterable by course).
import { useState } from 'react';
import { CalendarCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { PageHeader } from '@/components/PageHeader';
import { EmptyState } from '@/components/EmptyState';
import { ProgressBar } from '@/components/ProgressBar';
import { StatusBadge } from '@/components/StatusBadge';
import { formatDate, formatPercent } from '@/lib/utils';
import { useMyAttendance } from './api';

const ALL = 'all';
const PAGE = 25;

export function StudentAttendancePage() {
  const { data, isLoading } = useMyAttendance();
  const [courseFilter, setCourseFilter] = useState(ALL);
  const [visible, setVisible] = useState(PAGE);

  // Flatten every course's records into one list, newest first.
  const history = (data?.courses ?? [])
    .filter((course) => courseFilter === ALL || course.courseId === courseFilter)
    .flatMap((course) => course.history.map((record) => ({ ...record, code: course.code, title: course.title })))
    .sort((a, b) => b.date.localeCompare(a.date) || a.code.localeCompare(b.code));

  return (
    <>
      <PageHeader
        title="Attendance"
        description={data ? `${formatPercent(data.overallPercentage)} overall. Late counts as attended.` : undefined}
      />

      {isLoading ? (
        <Skeleton className="h-40 w-full" />
      ) : data?.courses.length === 0 ? (
        <EmptyState icon={CalendarCheck} title="No courses, so no attendance yet" />
      ) : (
        <div className="overflow-hidden rounded-3xl border bg-card shadow-card">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead>Course</TableHead>
                <TableHead className="text-right">Present</TableHead>
                <TableHead className="text-right">Late</TableHead>
                <TableHead className="text-right">Absent</TableHead>
                <TableHead className="w-56">Rate</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data?.courses.map((course) => (
                <TableRow key={course.courseId}>
                  <TableCell>
                    <span className="mr-2 font-mono text-xs text-muted-foreground">{course.code}</span>
                    <span className="font-medium">{course.title}</span>
                  </TableCell>
                  <TableCell className="text-right tabular-nums">{course.present}</TableCell>
                  <TableCell className="text-right tabular-nums">{course.late}</TableCell>
                  <TableCell className="text-right tabular-nums">{course.absent}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <ProgressBar value={course.percentage} className="w-32" />
                      <span className="text-xs tabular-nums">{formatPercent(course.percentage)}</span>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <section className="mt-8 space-y-3" aria-labelledby="history-heading">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="history-heading" className="text-sm font-medium">
            History
          </h2>
          <Select
            value={courseFilter}
            onValueChange={(value) => {
              setCourseFilter(value);
              setVisible(PAGE);
            }}
          >
            <SelectTrigger className="w-56" aria-label="Filter by course">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL}>All courses</SelectItem>
              {data?.courses.map((course) => (
                <SelectItem key={course.courseId} value={course.courseId}>
                  {course.code} · {course.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {!isLoading && history.length === 0 ? (
          <p className="text-sm text-muted-foreground">No attendance recorded yet.</p>
        ) : (
          <div className="overflow-hidden rounded-3xl border bg-card shadow-card">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead>Date</TableHead>
                  <TableHead>Course</TableHead>
                  <TableHead className="text-right">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {history.slice(0, visible).map((record) => (
                  <TableRow key={`${record.date}-${record.code}`}>
                    <TableCell className="tabular-nums">{formatDate(record.date)}</TableCell>
                    <TableCell>
                      <span className="mr-2 font-mono text-xs text-muted-foreground">{record.code}</span>
                      {record.title}
                    </TableCell>
                    <TableCell className="text-right">
                      <StatusBadge status={record.status} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}

        {history.length > visible && (
          <div className="flex justify-center">
            <Button variant="outline" size="sm" onClick={() => setVisible((v) => v + PAGE)}>
              Show older ({history.length - visible} more)
            </Button>
          </div>
        )}
      </section>
    </>
  );
}
