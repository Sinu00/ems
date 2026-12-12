// Data hooks for courses, rosters and enrollments.
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import type { Course, ListParams, Paginated, RosterEntry } from '@/lib/types';

export interface CoursePayload {
  code?: string;
  title?: string;
  description?: string | null;
  credits?: number;
  teacherId?: string | null;
}

export function useCourses(params: ListParams) {
  return useQuery({
    queryKey: ['courses', params],
    queryFn: async () => (await api.get<Paginated<Course>>('/courses', { params })).data,
    placeholderData: keepPreviousData,
  });
}

export function useCourse(id: string | undefined) {
  return useQuery({
    queryKey: ['courses', 'detail', id],
    queryFn: async () => (await api.get<{ data: Course }>(`/courses/${id}`)).data.data,
    enabled: !!id,
  });
}

export function useRoster(courseId: string | undefined) {
  return useQuery({
    queryKey: ['courses', 'roster', courseId],
    queryFn: async () => (await api.get<{ data: RosterEntry[] }>(`/courses/${courseId}/students`)).data.data,
    enabled: !!courseId,
  });
}

function useInvalidateCourses() {
  const queryClient = useQueryClient();
  return () => {
    queryClient.invalidateQueries({ queryKey: ['courses'] });
    queryClient.invalidateQueries({ queryKey: ['teachers'] });
    queryClient.invalidateQueries({ queryKey: ['students'] });
    queryClient.invalidateQueries({ queryKey: ['dashboard'] });
  };
}

export function useCreateCourse() {
  const invalidate = useInvalidateCourses();
  return useMutation({
    mutationFn: async (input: CoursePayload) => (await api.post<{ data: Course }>('/courses', input)).data.data,
    onSuccess: invalidate,
  });
}

export function useUpdateCourse() {
  const invalidate = useInvalidateCourses();
  return useMutation({
    mutationFn: async ({ id, input }: { id: string; input: CoursePayload }) =>
      (await api.patch<{ data: Course }>(`/courses/${id}`, input)).data.data,
    onSuccess: invalidate,
  });
}

export function useDeleteCourse() {
  const invalidate = useInvalidateCourses();
  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/courses/${id}`);
    },
    onSuccess: invalidate,
  });
}

export function useEnrollStudent(courseId: string) {
  const invalidate = useInvalidateCourses();
  return useMutation({
    mutationFn: async (studentId: string) => {
      await api.post(`/courses/${courseId}/enrollments`, { studentId });
    },
    onSuccess: invalidate,
  });
}

export function useUnenrollStudent(courseId: string) {
  const invalidate = useInvalidateCourses();
  return useMutation({
    mutationFn: async (studentId: string) => {
      await api.delete(`/courses/${courseId}/enrollments/${studentId}`);
    },
    onSuccess: invalidate,
  });
}
