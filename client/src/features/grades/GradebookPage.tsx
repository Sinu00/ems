// Teacher: the gradebook (students × assessments). Pick an assessment, or start a new one,
// and its column becomes editable. Saving again updates existing scores (the API upserts).
import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router';
import { toast } from 'sonner';
import { ArrowLeft, Loader2, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { EmptyState } from '@/components/EmptyState';
import { cn, formatPercent, getErrorMessage } from '@/lib/utils';
import { useCourse } from '@/features/courses/api';
import { useGradebook, useSaveGrades } from './api';

const NEW_ASSESSMENT = '__new__';

export function GradebookPage() {
  const { id } = useParams<{ id: string }>();
  const courseId = id!;
  const { data: course } = useCourse(courseId);
  const { data: gradebook, isLoading } = useGradebook(courseId);
  const save = useSaveGrades(courseId);

  const [selected, setSelected] = useState<string>('');
  const [newName, setNewName] = useState('');
  const [maxScore, setMaxScore] = useState('100');
  const [scores, setScores] = useState<Record<string, string>>({});

  const assessments = useMemo(() => gradebook?.assessments ?? [], [gradebook]);
  const students = gradebook?.students ?? [];

  // Pick the first assessment once the gradebook loads (or "new" if there are none).
  useEffect(() => {
    if (gradebook && !selected) setSelected(assessments[0] ?? NEW_ASSESSMENT);
  }, [gradebook, assessments, selected]);

  // Load the chosen assessment's scores into the editable column.
  useEffect(() => {
    if (!gradebook || !selected) return;
    if (selected === NEW_ASSESSMENT) {
      setMaxScore('100');
      setScores({});
      return;
    }
    const existing = gradebook.students.flatMap((s) => s.grades).find((g) => g.assessment === selected);
    setMaxScore(String(existing?.maxScore ?? 100));
    setScores(
      Object.fromEntries(
        gradebook.students.map((student) => {
          const grade = student.grades.find((g) => g.assessment === selected);
          return [student.studentId, grade ? String(grade.score) : ''];
        }),
      ),
    );
  }, [gradebook, selected]);

  const isNew = selected === NEW_ASSESSMENT;
  const editingName = isNew ? newName.trim() : selected;
  const max = Number(maxScore);

  // Problems that block saving, shown next to the Save button.
  function findProblem(): string | null {
    if (!editingName) return 'Name the assessment';
    if (isNew && assessments.includes(editingName)) return `“${editingName}” already exists; pick it from the list`;
    if (!(max > 0)) return 'Max score must be more than 0';
    const entered = Object.values(scores).filter((value) => value.trim() !== '');
    if (entered.length === 0) return 'Enter at least one score';
    if (entered.some((value) => Number.isNaN(Number(value)) || Number(value) < 0 || Number(value) > max)) {
      return `Scores must be between 0 and ${max}`;
    }
    return null;
  }
  const problem = gradebook ? findProblem() : null;

  async function handleSave() {
    const records = Object.entries(scores)
      .filter(([, value]) => value.trim() !== '')
      .map(([studentId, value]) => ({ studentId, score: Number(value) }));
    try {
      await save.mutateAsync({ assessment: editingName, maxScore: max, records });
      toast.success(`${editingName} saved for ${records.length} students`);
      if (isNew) {
        setSelected(editingName);
        setNewName('');
      }
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  }

  // Columns: every saved assessment, plus a column for the new one being entered.
  const columns = isNew ? [...assessments, NEW_ASSESSMENT] : assessments;

  return (
    <>
      <Link to="/teacher" className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-3.5" /> My courses
      </Link>

      <div className="mb-6 space-y-1">
        <p className="font-mono text-xs text-muted-foreground">{course?.code ?? ' '}</p>
        <h1 className="text-xl font-semibold tracking-tight">Gradebook{course ? ` · ${course.title}` : ''}</h1>
      </div>

      <div className="mb-4 flex flex-wrap items-end gap-3 rounded-3xl border bg-card p-4 shadow-card">
        <div className="grid gap-1.5">
          <Label htmlFor="assessment">Assessment</Label>
          <Select value={selected} onValueChange={setSelected}>
            <SelectTrigger id="assessment" className="w-48 bg-background">
              <SelectValue placeholder="Choose…" />
            </SelectTrigger>
            <SelectContent>
              {assessments.map((name) => (
                <SelectItem key={name} value={name}>
                  {name}
                </SelectItem>
              ))}
              <SelectItem value={NEW_ASSESSMENT}>New assessment…</SelectItem>
            </SelectContent>
          </Select>
        </div>
        {isNew && (
          <div className="grid gap-1.5">
            <Label htmlFor="assessment-name">Name</Label>
            <Input
              id="assessment-name"
              value={newName}
              onChange={(event) => setNewName(event.target.value)}
              placeholder="e.g. Quiz 2"
              className="w-48 bg-background"
            />
          </div>
        )}
        <div className="grid gap-1.5">
          <Label htmlFor="max-score">Out of</Label>
          <Input
            id="max-score"
            type="number"
            min={1}
            value={maxScore}
            onChange={(event) => setMaxScore(event.target.value)}
            className="w-24 bg-background"
          />
        </div>
        <div className="ml-auto flex items-center gap-3">
          {problem && <span className="text-xs text-muted-foreground">{problem}</span>}
          <Button onClick={handleSave} disabled={!!problem || save.isPending}>
            {save.isPending && <Loader2 className="animate-spin" />}
            Save scores
          </Button>
        </div>
      </div>

      {isLoading ? (
        <Skeleton className="h-64 w-full" />
      ) : students.length === 0 ? (
        <EmptyState icon={Users} title="No students in this course yet" />
      ) : (
        <div className="overflow-hidden rounded-3xl border bg-card shadow-card">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead>Student</TableHead>
                {columns.map((name) => (
                  <TableHead
                    key={name}
                    className={cn('text-right', name === selected && 'bg-brand/5 text-foreground')}
                  >
                    {name === NEW_ASSESSMENT ? newName.trim() || 'New assessment' : name}
                  </TableHead>
                ))}
                <TableHead className="text-right">Average</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {students.map((student) => {
                const percentages = student.grades.map((g) => g.percentage ?? 0);
                const average = percentages.length
                  ? percentages.reduce((sum, value) => sum + value, 0) / percentages.length
                  : null;
                return (
                  <TableRow key={student.studentId}>
                    <TableCell>
                      <div className="font-medium">{student.name}</div>
                      <div className="font-mono text-xs text-muted-foreground">{student.rollNumber}</div>
                    </TableCell>
                    {columns.map((name) => {
                      if (name === selected) {
                        return (
                          <TableCell key={name} className="bg-brand/5 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              <Input
                                type="number"
                                inputMode="decimal"
                                min={0}
                                max={max || undefined}
                                step="0.5"
                                value={scores[student.studentId] ?? ''}
                                onChange={(event) =>
                                  setScores((current) => ({ ...current, [student.studentId]: event.target.value }))
                                }
                                aria-label={`Score for ${student.name}`}
                                className="h-8 w-20 bg-background text-right tabular-nums"
                              />
                              <span className="w-8 text-left text-xs text-muted-foreground">/ {maxScore || '—'}</span>
                            </div>
                          </TableCell>
                        );
                      }
                      const grade = student.grades.find((g) => g.assessment === name);
                      return (
                        <TableCell key={name} className="text-right tabular-nums">
                          {grade ? (
                            <>
                              {grade.score}
                              <span className="text-muted-foreground"> / {grade.maxScore}</span>
                            </>
                          ) : (
                            <span className="text-muted-foreground">—</span>
                          )}
                        </TableCell>
                      );
                    })}
                    <TableCell className="text-right font-medium tabular-nums">{formatPercent(average)}</TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}
    </>
  );
}
