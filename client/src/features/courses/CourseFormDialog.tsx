// Create or edit a course, including which teacher teaches it.
import { useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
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
import type { Course } from '@/lib/types';
import { useTeacherOptions } from '@/features/teachers/api';
import { useCreateCourse, useUpdateCourse } from './api';
import { courseFormSchema, emptyCourseForm, NO_TEACHER, toCoursePayload, type CourseFormValues } from './schema';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  course?: Course | null;
}

export function CourseFormDialog({ open, onOpenChange, course }: Props) {
  const createCourse = useCreateCourse();
  const updateCourse = useUpdateCourse();
  const { data: teachers } = useTeacherOptions();
  const pending = createCourse.isPending || updateCourse.isPending;

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CourseFormValues>({ resolver: zodResolver(courseFormSchema), defaultValues: emptyCourseForm });

  useEffect(() => {
    if (!open) return;
    reset(
      course
        ? {
            code: course.code,
            title: course.title,
            credits: course.credits,
            teacherId: course.teacher?.id ?? NO_TEACHER,
            description: course.description ?? '',
          }
        : emptyCourseForm,
    );
  }, [open, course, reset]);

  async function onSubmit(values: CourseFormValues) {
    try {
      if (course) {
        await updateCourse.mutateAsync({ id: course.id, input: toCoursePayload(values, 'edit') });
        toast.success(`Saved ${values.code.toUpperCase()}`);
      } else {
        await createCourse.mutateAsync(toCoursePayload(values, 'create'));
        toast.success(`${values.code.toUpperCase()} created`);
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
          <DialogTitle>{course ? `Edit ${course.code}` : 'New course'}</DialogTitle>
          <DialogDescription>A course has one teacher. You can change it later.</DialogDescription>
        </DialogHeader>

        <form id="course-form" onSubmit={handleSubmit(onSubmit)} className="grid gap-4 sm:grid-cols-3" noValidate>
          <FormField label="Code" htmlFor="code" error={errors.code?.message}>
            <Input id="code" placeholder="CS301" className="uppercase" aria-invalid={!!errors.code} {...register('code')} />
          </FormField>
          <FormField label="Title" htmlFor="title" error={errors.title?.message} className="sm:col-span-2">
            <Input id="title" aria-invalid={!!errors.title} {...register('title')} />
          </FormField>
          <FormField label="Credits" htmlFor="credits" error={errors.credits?.message}>
            <Input
              id="credits"
              type="number"
              min={1}
              max={10}
              aria-invalid={!!errors.credits}
              {...register('credits', { valueAsNumber: true })}
            />
          </FormField>
          <FormField label="Teacher" htmlFor="teacherId" error={errors.teacherId?.message} className="sm:col-span-2">
            <Controller
              control={control}
              name="teacherId"
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger id="teacherId">
                    <SelectValue placeholder="Choose a teacher" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={NO_TEACHER}>No teacher yet</SelectItem>
                    {teachers?.data.map((teacher) => (
                      <SelectItem key={teacher.id} value={teacher.id}>
                        {teacher.name} · {teacher.department}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </FormField>
          <FormField label="Description" htmlFor="description" error={errors.description?.message} className="sm:col-span-3">
            <Textarea id="description" rows={3} {...register('description')} />
          </FormField>
        </form>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={pending}>
            Cancel
          </Button>
          <Button type="submit" form="course-form" disabled={pending}>
            {pending && <Loader2 className="animate-spin" />}
            {course ? 'Save changes' : 'Create course'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
