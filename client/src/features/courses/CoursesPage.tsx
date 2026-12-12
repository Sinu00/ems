// Admin: courses table. Clicking a row opens the course (roster + enrollments).
import { useState } from 'react';
import { useNavigate } from 'react-router';
import type { ColumnDef } from '@tanstack/react-table';
import { toast } from 'sonner';
import { ArrowRight, Pencil, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DropdownMenuItem, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';
import { PageHeader } from '@/components/PageHeader';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { DataTable } from '@/components/data-table/DataTable';
import { RowActions } from '@/components/data-table/RowActions';
import { useListParams } from '@/components/data-table/useListParams';
import { getErrorMessage } from '@/lib/utils';
import type { Course } from '@/lib/types';
import { useCourses, useDeleteCourse } from './api';
import { CourseFormDialog } from './CourseFormDialog';

export function CoursesPage() {
  const navigate = useNavigate();
  const { params, updateParams } = useListParams('code');
  const { data, isLoading } = useCourses(params);
  const deleteCourse = useDeleteCourse();

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Course | null>(null);
  const [deleting, setDeleting] = useState<Course | null>(null);

  async function confirmDelete() {
    if (!deleting) return;
    try {
      await deleteCourse.mutateAsync(deleting.id);
      toast.success(`${deleting.code} deleted`);
      setDeleting(null);
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  }

  const columns: ColumnDef<Course>[] = [
    {
      id: 'code',
      header: 'Code',
      cell: ({ row }) => <span className="font-mono text-xs font-medium">{row.original.code}</span>,
    },
    { id: 'title', header: 'Title', cell: ({ row }) => <span className="font-medium">{row.original.title}</span> },
    {
      id: 'teacher',
      header: 'Teacher',
      enableSorting: false,
      cell: ({ row }) =>
        row.original.teacher ? (
          row.original.teacher.name
        ) : (
          <span className="inline-flex items-center gap-1.5 text-muted-foreground"><span className="size-1.5 rounded-full bg-warning" aria-hidden />Unassigned</span>
        ),
    },
    { id: 'credits', header: 'Credits', cell: ({ row }) => <span className="tabular-nums">{row.original.credits}</span> },
    {
      id: 'students',
      header: 'Students',
      enableSorting: false,
      cell: ({ row }) => <span className="tabular-nums">{row.original.studentCount}</span>,
    },
    {
      id: 'actions',
      header: () => <span className="sr-only">Actions</span>,
      enableSorting: false,
      cell: ({ row }) => (
        <RowActions label={`Actions for ${row.original.code}`}>
          <DropdownMenuItem onSelect={() => navigate(`/admin/courses/${row.original.id}`)}>
            <ArrowRight /> Open
          </DropdownMenuItem>
          <DropdownMenuItem
            onSelect={() => {
              setEditing(row.original);
              setFormOpen(true);
            }}
          >
            <Pencil /> Edit
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="destructive" onSelect={() => setDeleting(row.original)}>
            <Trash2 /> Delete
          </DropdownMenuItem>
        </RowActions>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title="Courses"
        description={data ? `${data.meta.total} courses this term` : undefined}
        actions={
          <Button
            onClick={() => {
              setEditing(null);
              setFormOpen(true);
            }}
          >
            <Plus /> New course
          </Button>
        }
      />

      <DataTable
        columns={columns}
        data={data?.data}
        meta={data?.meta}
        isLoading={isLoading}
        params={params}
        onParamsChange={updateParams}
        searchPlaceholder="Search code or title"
        emptyTitle="No courses yet"
        onRowClick={(course) => navigate(`/admin/courses/${course.id}`)}
      />

      <CourseFormDialog open={formOpen} onOpenChange={setFormOpen} course={editing} />
      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(open) => !open && setDeleting(null)}
        title={`Delete ${deleting?.code ?? 'course'}?`}
        description="All enrollments, attendance and grades for this course are deleted too. This can't be undone."
        pending={deleteCourse.isPending}
        onConfirm={confirmDelete}
      />
    </>
  );
}
