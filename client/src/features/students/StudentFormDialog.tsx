// Create or edit a student. Same dialog for both; `student` decides which.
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
import type { Student } from '@/lib/types';
import { useCreateStudent, useUpdateStudent } from './api';
import {
  createStudentFormSchema,
  editStudentFormSchema,
  emptyStudentForm,
  toStudentPayload,
  type StudentFormValues,
} from './schema';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  student?: Student | null; // set = edit mode
}

export function StudentFormDialog({ open, onOpenChange, student }: Props) {
  const mode = student ? 'edit' : 'create';
  const createStudent = useCreateStudent();
  const updateStudent = useUpdateStudent();
  const pending = createStudent.isPending || updateStudent.isPending;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<StudentFormValues>({
    resolver: zodResolver(mode === 'create' ? createStudentFormSchema : editStudentFormSchema),
    defaultValues: emptyStudentForm,
  });

  // Fill the form each time the dialog opens.
  useEffect(() => {
    if (!open) return;
    reset(
      student
        ? {
            name: student.name,
            email: student.email,
            password: '',
            rollNumber: student.rollNumber,
            dateOfBirth: student.dateOfBirth ?? '',
            phone: student.phone ?? '',
            guardianName: student.guardianName ?? '',
            yearOfStudy: student.yearOfStudy,
          }
        : emptyStudentForm,
    );
  }, [open, student, reset]);

  async function onSubmit(values: StudentFormValues) {
    try {
      if (student) {
        await updateStudent.mutateAsync({ id: student.id, input: toStudentPayload(values, 'edit') });
        toast.success(`Saved changes to ${values.name}`);
      } else {
        await createStudent.mutateAsync(toStudentPayload(values, 'create'));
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
          <DialogTitle>{student ? 'Edit student' : 'Add student'}</DialogTitle>
          <DialogDescription>
            {student
              ? 'Leave the password empty to keep the current one.'
              : 'This also creates their login. Share the email and password with them.'}
          </DialogDescription>
        </DialogHeader>

        <form id="student-form" onSubmit={handleSubmit(onSubmit)} className="grid gap-4 sm:grid-cols-2" noValidate>
          <FormField label="Full name" htmlFor="name" error={errors.name?.message} className="sm:col-span-2">
            <Input id="name" aria-invalid={!!errors.name} {...register('name')} />
          </FormField>
          <FormField label="Email" htmlFor="email" error={errors.email?.message}>
            <Input id="email" type="email" aria-invalid={!!errors.email} {...register('email')} />
          </FormField>
          <FormField label={student ? 'New password' : 'Password'} htmlFor="password" error={errors.password?.message}>
            <Input
              id="password"
              type="password"
              autoComplete="new-password"
              aria-invalid={!!errors.password}
              {...register('password')}
            />
          </FormField>
          <FormField label="Roll number" htmlFor="rollNumber" error={errors.rollNumber?.message}>
            <Input id="rollNumber" placeholder="EMS-041" aria-invalid={!!errors.rollNumber} {...register('rollNumber')} />
          </FormField>
          <FormField label="Year of study" htmlFor="yearOfStudy" error={errors.yearOfStudy?.message}>
            <Input
              id="yearOfStudy"
              type="number"
              min={1}
              max={6}
              aria-invalid={!!errors.yearOfStudy}
              {...register('yearOfStudy', { valueAsNumber: true })}
            />
          </FormField>
          <FormField label="Date of birth" htmlFor="dateOfBirth" error={errors.dateOfBirth?.message}>
            <Input id="dateOfBirth" type="date" {...register('dateOfBirth')} />
          </FormField>
          <FormField label="Phone" htmlFor="phone" error={errors.phone?.message}>
            <Input id="phone" type="tel" {...register('phone')} />
          </FormField>
          <FormField label="Guardian" htmlFor="guardianName" error={errors.guardianName?.message} className="sm:col-span-2">
            <Input id="guardianName" {...register('guardianName')} />
          </FormField>
        </form>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={pending}>
            Cancel
          </Button>
          <Button type="submit" form="student-form" disabled={pending}>
            {pending && <Loader2 className="animate-spin" />}
            {student ? 'Save changes' : 'Add student'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
