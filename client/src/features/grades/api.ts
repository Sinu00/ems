import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import type { Gradebook } from '@/lib/types';

export function useGradebook(courseId: string) {
  return useQuery({
    queryKey: ['grades', courseId],
    queryFn: async () => (await api.get<{ data: Gradebook }>(`/courses/${courseId}/grades`)).data.data,
  });
}

export interface SaveGradesInput {
  assessment: string;
  maxScore: number;
  records: { studentId: string; score: number }[];
}

export function useSaveGrades(courseId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: SaveGradesInput) =>
      (await api.put<{ data: { saved: number } }>(`/courses/${courseId}/grades`, input)).data.data,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['grades', courseId] });
      queryClient.invalidateQueries({ queryKey: ['teacher', 'courses'] });
    },
  });
}
