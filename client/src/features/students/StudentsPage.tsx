// Admin: students table with search, sort, pagination and create / view / edit / delete.
import { useState } from 'react';
import type { ColumnDef } from '@tanstack/react-table';
import { toast } from 'sonner';
import { Eye, Pencil, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DropdownMenuItem, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';
import { PageHeader } from '@/components/PageHeader';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { DataTable } from '@/components/data-table/DataTable';
import { RowActions } from '@/components/data-table/RowActions';
import { useListParams } from '@/components/data-table/useListParams';
import { formatDate, getErrorMessage } from '@/lib/utils';
import type { Student } from '@/lib/types';
import { useDeleteStudent, useStudents } from './api';
import { StudentFormDialog } from './StudentFormDialog';
import { StudentDetailsDialog } from './StudentDetailsDialog';

export function StudentsPage() {
  const { params, updateParams } = useListParams('name');
  const { data, isLoading } = useStudents(params);
  const deleteStudent = useDeleteStudent();

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Student | null>(null);
  const [viewingId, setViewingId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<Student | null>(null);

  function openCreate() {
    setEditing(null);
    setFormOpen(true);
  }

  function openEdit(student: Student) {
    setEditing(student);
    setFormOpen(true);
  }

  async function confirmDelete() {
    if (!deleting) return;
    try {
      await deleteStudent.mutateAsync(deleting.id);
      toast.success(`${deleting.name} removed`);
      setDeleting(null);
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  }

  const columns: ColumnDef<Student>[] = [
    {
      id: 'name',
      header: 'Name',
      cell: ({ row }) => (
        <div className="min-w-0">
          <div className="font-medium">{row.original.name}</div>
          <div className="text-xs text-muted-foreground">{row.original.email}</div>
        </div>
      ),
    },
    {
      id: 'rollNumber',
      header: 'Roll no.',
      cell: ({ row }) => <span className="font-mono text-xs">{row.original.rollNumber}</span>,
    },
    { id: 'yearOfStudy', header: 'Year', cell: ({ row }) => row.original.yearOfStudy },
    {
      id: 'phone',
      header: 'Phone',
      enableSorting: false,
      cell: ({ row }) => <span className="text-muted-foreground">{row.original.phone ?? '—'}</span>,
    },
    {
      id: 'createdAt',
      header: 'Added',
      cell: ({ row }) => <span className="text-muted-foreground">{formatDate(row.original.createdAt)}</span>,
    },
    {
      id: 'actions',
      header: () => <span className="sr-only">Actions</span>,
      enableSorting: false,
      cell: ({ row }) => (
        <RowActions label={`Actions for ${row.original.name}`}>
          <DropdownMenuItem onSelect={() => setViewingId(row.original.id)}>
            <Eye /> View
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => openEdit(row.original)}>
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
        title="Students"
        description={data ? `${data.meta.total} enrolled at the school` : undefined}
        actions={
          <Button onClick={openCreate}>
            <Plus /> Add student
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
        searchPlaceholder="Search name, email or roll no."
        emptyTitle="No students yet"
        emptyDescription="Add the first student to get started."
        onRowClick={(student) => setViewingId(student.id)}
      />

      <StudentFormDialog open={formOpen} onOpenChange={setFormOpen} student={editing} />
      <StudentDetailsDialog studentId={viewingId} onClose={() => setViewingId(null)} />
      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(open) => !open && setDeleting(null)}
        title={`Delete ${deleting?.name ?? 'student'}?`}
        description="Their login, enrollments, attendance and grades are deleted too. This can't be undone."
        pending={deleteStudent.isPending}
        onConfirm={confirmDelete}
      />
    </>
  );
}
