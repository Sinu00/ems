// Student: every assessment score, grouped by course, with course and overall averages.
import { NotebookPen } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { PageHeader } from '@/components/PageHeader';
import { EmptyState } from '@/components/EmptyState';
import { formatPercent } from '@/lib/utils';
import { useMyGrades } from './api';

export function StudentGradesPage() {
  const { data, isLoading } = useMyGrades();

  return (
    <>
      <PageHeader
        title="Grades"
        description={
          data ? `Overall average ${formatPercent(data.overallAverage)}, the mean of every assessment below.` : undefined
        }
      />

      {isLoading && <Skeleton className="h-64 w-full" />}

      {data?.courses.length === 0 && <EmptyState icon={NotebookPen} title="No grades yet" />}

      <div className="overflow-hidden rounded-3xl border bg-card shadow-card">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead>Assessment</TableHead>
              <TableHead className="text-right">Score</TableHead>
              <TableHead className="text-right">Out of</TableHead>
              <TableHead className="text-right">Percent</TableHead>
            </TableRow>
          </TableHeader>
          {data?.courses.map((course) => (
            // One <tbody> per course: a heading row, then its assessments.
            <TableBody key={course.courseId} className="border-t first:border-t-0">
              <TableRow className="bg-muted/40 hover:bg-muted/40">
                <TableCell>
                  <span className="mr-2 font-mono text-xs text-muted-foreground">{course.code}</span>
                  <span className="font-medium">{course.title}</span>
                </TableCell>
                <TableCell colSpan={2} className="text-right text-xs text-muted-foreground">
                  Course average
                </TableCell>
                <TableCell className="text-right font-semibold tabular-nums">
                  {formatPercent(course.averagePercentage)}
                </TableCell>
              </TableRow>
              {course.grades.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-muted-foreground">
                    Nothing graded yet.
                  </TableCell>
                </TableRow>
              ) : (
                course.grades.map((grade) => (
                  <TableRow key={grade.assessment}>
                    <TableCell className="pl-6">{grade.assessment}</TableCell>
                    <TableCell className="text-right tabular-nums">{grade.score}</TableCell>
                    <TableCell className="text-right text-muted-foreground tabular-nums">{grade.maxScore}</TableCell>
                    <TableCell className="text-right tabular-nums">{formatPercent(grade.percentage)}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          ))}
        </Table>
      </div>
    </>
  );
}
