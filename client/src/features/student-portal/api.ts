// The logged-in student's own data.
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import type { MyAttendance, MyCourse, MyGrades } from '@/lib/types';

export function useMyCourses() {
  return useQuery({
    queryKey: ['me', 'courses'],
    queryFn: async () => (await api.get<{ data: MyCourse[] }>('/students/me/courses')).data.data,
  });
}

export function useMyAttendance() {
  return useQuery({
    queryKey: ['me', 'attendance'],
    queryFn: async () => (await api.get<{ data: MyAttendance }>('/students/me/attendance')).data.data,
  });
}

export function useMyGrades() {
  return useQuery({
    queryKey: ['me', 'grades'],
    queryFn: async () => (await api.get<{ data: MyGrades }>('/students/me/grades')).data.data,
  });
}
