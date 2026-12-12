// Data hooks for students. Each hook wraps one API call in TanStack Query,
// which handles caching, loading/error state and refetching.
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import type { ListParams, Paginated, Student, StudentDetail } from '@/lib/types';

export interface StudentPayload {
  name?: string;
  email?: string;
  password?: string;
  rollNumber?: string;
  dateOfBirth?: string | null;
  phone?: string | null;
  guardianName?: string | null;
  yearOfStudy?: number;
}

export function useStudents(params: ListParams) {
  return useQuery({
    queryKey: ['students', params],
    queryFn: async () => (await api.get<Paginated<Student>>('/students', { params })).data,
    placeholderData: keepPreviousData, // keep showing the old page while the next one loads
  });
}

export function useStudent(id: string | null) {
  return useQuery({
    queryKey: ['students', 'detail', id],
    queryFn: async () => (await api.get<{ data: StudentDetail }>(`/students/${id}`)).data.data,
    enabled: !!id,
  });
}

// After any change, refetch every students query plus the dashboard totals.
function useInvalidateStudents() {
  const queryClient = useQueryClient();
  return () => {
    queryClient.invalidateQueries({ queryKey: ['students'] });
    queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    queryClient.invalidateQueries({ queryKey: ['courses'] });
  };
}

export function useCreateStudent() {
  const invalidate = useInvalidateStudents();
  return useMutation({
    mutationFn: async (input: StudentPayload) => (await api.post<{ data: Student }>('/students', input)).data.data,
    onSuccess: invalidate,
  });
}

export function useUpdateStudent() {
  const invalidate = useInvalidateStudents();
  return useMutation({
    mutationFn: async ({ id, input }: { id: string; input: StudentPayload }) =>
      (await api.patch<{ data: Student }>(`/students/${id}`, input)).data.data,
    onSuccess: invalidate,
  });
}

export function useDeleteStudent() {
  const invalidate = useInvalidateStudents();
  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/students/${id}`);
    },
    onSuccess: invalidate,
  });
}
