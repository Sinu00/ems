// Data hooks for teachers (admin CRUD) and the logged-in teacher's own courses.
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import type { ListParams, Paginated, Teacher, TeacherCourse, TeacherDetail } from '@/lib/types';

export interface TeacherPayload {
  name?: string;
  email?: string;
  password?: string;
  employeeId?: string;
  department?: string;
  phone?: string | null;
}

export function useTeachers(params: ListParams) {
  return useQuery({
    queryKey: ['teachers', params],
    queryFn: async () => (await api.get<Paginated<Teacher>>('/teachers', { params })).data,
    placeholderData: keepPreviousData,
  });
}

export function useTeacher(id: string | null) {
  return useQuery({
    queryKey: ['teachers', 'detail', id],
    queryFn: async () => (await api.get<{ data: TeacherDetail }>(`/teachers/${id}`)).data.data,
    enabled: !!id,
  });
}

// All teachers, for the "assign teacher" dropdown.
export function useTeacherOptions() {
  return useTeachers({ page: 1, limit: 100, sortBy: 'name', order: 'asc' });
}

function useInvalidateTeachers() {
  const queryClient = useQueryClient();
  return () => {
    queryClient.invalidateQueries({ queryKey: ['teachers'] });
    queryClient.invalidateQueries({ queryKey: ['courses'] });
    queryClient.invalidateQueries({ queryKey: ['dashboard'] });
  };
}

export function useCreateTeacher() {
  const invalidate = useInvalidateTeachers();
  return useMutation({
    mutationFn: async (input: TeacherPayload) => (await api.post<{ data: Teacher }>('/teachers', input)).data.data,
    onSuccess: invalidate,
  });
}

export function useUpdateTeacher() {
  const invalidate = useInvalidateTeachers();
  return useMutation({
    mutationFn: async ({ id, input }: { id: string; input: TeacherPayload }) =>
      (await api.patch<{ data: Teacher }>(`/teachers/${id}`, input)).data.data,
    onSuccess: invalidate,
  });
}

export function useDeleteTeacher() {
  const invalidate = useInvalidateTeachers();
  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/teachers/${id}`);
    },
    onSuccess: invalidate,
  });
}

// ---------- Teacher portal ----------

export function useMyTeachingCourses() {
  return useQuery({
    queryKey: ['teacher', 'courses'],
    queryFn: async () => (await api.get<{ data: TeacherCourse[] }>('/teachers/me/courses')).data.data,
  });
}
