import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import type { AttendanceSheet, AttendanceStatus } from '@/lib/types';

export function useAttendanceSheet(courseId: string, date: string) {
  return useQuery({
    queryKey: ['attendance', courseId, date],
    queryFn: async () =>
      (await api.get<{ data: AttendanceSheet }>(`/courses/${courseId}/attendance`, { params: { date } })).data.data,
    enabled: !!date,
  });
}

export function useSaveAttendance(courseId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: { date: string; records: { studentId: string; status: AttendanceStatus }[] }) =>
      (await api.put<{ data: { saved: number } }>(`/courses/${courseId}/attendance`, input)).data.data,
    onSuccess: (_result, input) => {
      queryClient.invalidateQueries({ queryKey: ['attendance', courseId, input.date] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });
}
