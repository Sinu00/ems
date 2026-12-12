// Admin: teachers table with search, sort, pagination and create / view / edit / delete.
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
import { getErrorMessage } from '@/lib/utils';
import type { Teacher } from '@/lib/types';
import { useDeleteTeacher, useTeachers } from './api';
import { TeacherFormDialog } from './TeacherFormDialog';
import { TeacherDetailsDialog } from './TeacherDetailsDialog';

export function TeachersPage() {
  const { params, updateParams } = useListParams('name');
  const { data, isLoading } = useTeachers(params);
  const deleteTeacher = useDeleteTeacher();

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Teacher | null>(null);
  const [viewingId, setViewingId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<Teacher | null>(null);

  async function confirmDelete() {
    if (!deleting) return;
    try {
      await deleteTeacher.mutateAsync(deleting.id);
      toast.success(`${deleting.name} removed`);
      setDeleting(null);
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  }

  const columns: ColumnDef<Teacher>[] = [
    {
      id: 'name',
      header: 'Name',
      cell: ({ row }) => (
        <div>
          <div className="font-medium">{row.original.name}</div>
          <div className="text-xs text-muted-foreground">{row.original.email}</div>
        </div>
      ),
    },
    {
      id: 'employeeId',
      header: 'Employee ID',
      cell: ({ row }) => <span className="font-mono text-xs">{row.original.employeeId}</span>,
    },
    { id: 'department', header: 'Department', cell: ({ row }) => row.original.department },
    {
      id: 'phone',
      header: 'Phone',
      enableSorting: false,
      cell: ({ row }) => <span className="text-muted-foreground">{row.original.phone ?? '—'}</span>,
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
        title="Teachers"
        description={data ? `${data.meta.total} on staff` : undefined}
        actions={
          <Button
            onClick={() => {
              setEditing(null);
              setFormOpen(true);
            }}
          >
            <Plus /> Add teacher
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
        searchPlaceholder="Search name, email or department"
        emptyTitle="No teachers yet"
        onRowClick={(teacher) => setViewingId(teacher.id)}
      />

      <TeacherFormDialog open={formOpen} onOpenChange={setFormOpen} teacher={editing} />
      <TeacherDetailsDialog teacherId={viewingId} onClose={() => setViewingId(null)} />
      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(open) => !open && setDeleting(null)}
        title={`Delete ${deleting?.name ?? 'teacher'}?`}
        description="Their login is deleted and any courses they teach are left without a teacher."
        pending={deleteTeacher.isPending}
        onConfirm={confirmDelete}
      />
    </>
  );
}
