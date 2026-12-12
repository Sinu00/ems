// Create or edit a teacher.
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { FormField } from '@/components/FormField';
import { getErrorMessage } from '@/lib/utils';
import type { Teacher } from '@/lib/types';
import { useCreateTeacher, useUpdateTeacher } from './api';
import {
  createTeacherFormSchema,
  editTeacherFormSchema,
  emptyTeacherForm,
  toTeacherPayload,
  type TeacherFormValues,
} from './schema';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  teacher?: Teacher | null;
}

export function TeacherFormDialog({ open, onOpenChange, teacher }: Props) {
  const createTeacher = useCreateTeacher();
  const updateTeacher = useUpdateTeacher();
  const pending = createTeacher.isPending || updateTeacher.isPending;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<TeacherFormValues>({
    resolver: zodResolver(teacher ? editTeacherFormSchema : createTeacherFormSchema),
    defaultValues: emptyTeacherForm,
  });

  useEffect(() => {
    if (!open) return;
    reset(
      teacher
        ? {
            name: teacher.name,
            email: teacher.email,
            password: '',
            employeeId: teacher.employeeId,
            department: teacher.department,
            phone: teacher.phone ?? '',
          }
        : emptyTeacherForm,
    );
  }, [open, teacher, reset]);

  async function onSubmit(values: TeacherFormValues) {
    try {
      if (teacher) {
        await updateTeacher.mutateAsync({ id: teacher.id, input: toTeacherPayload(values, 'edit') });
        toast.success(`Saved changes to ${values.name}`);
      } else {
        await createTeacher.mutateAsync(toTeacherPayload(values, 'create'));
        toast.success(`${values.name} added`);
      }
      onOpenChange(false);
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{teacher ? 'Edit teacher' : 'Add teacher'}</DialogTitle>
          <DialogDescription>
            {teacher ? 'Leave the password empty to keep the current one.' : 'This also creates their login.'}
          </DialogDescription>
        </DialogHeader>

        <form id="teacher-form" onSubmit={handleSubmit(onSubmit)} className="grid gap-4 sm:grid-cols-2" noValidate>
          <FormField label="Full name" htmlFor="name" error={errors.name?.message} className="sm:col-span-2">
            <Input id="name" aria-invalid={!!errors.name} {...register('name')} />
          </FormField>
          <FormField label="Email" htmlFor="email" error={errors.email?.message}>
            <Input id="email" type="email" aria-invalid={!!errors.email} {...register('email')} />
          </FormField>
          <FormField label={teacher ? 'New password' : 'Password'} htmlFor="password" error={errors.password?.message}>
            <Input
              id="password"
              type="password"
              autoComplete="new-password"
              aria-invalid={!!errors.password}
              {...register('password')}
            />
          </FormField>
          <FormField label="Employee ID" htmlFor="employeeId" error={errors.employeeId?.message}>
            <Input id="employeeId" placeholder="T-007" aria-invalid={!!errors.employeeId} {...register('employeeId')} />
          </FormField>
          <FormField label="Department" htmlFor="department" error={errors.department?.message}>
            <Input id="department" aria-invalid={!!errors.department} {...register('department')} />
          </FormField>
          <FormField label="Phone" htmlFor="phone" error={errors.phone?.message}>
            <Input id="phone" type="tel" {...register('phone')} />
          </FormField>
        </form>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={pending}>
            Cancel
          </Button>
          <Button type="submit" form="teacher-form" disabled={pending}>
            {pending && <Loader2 className="animate-spin" />}
            {teacher ? 'Save changes' : 'Add teacher'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
