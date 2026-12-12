// Sidebar links for each role.
import {
  BookOpen,
  CalendarCheck,
  GraduationCap,
  LayoutDashboard,
  type LucideIcon,
  NotebookPen,
  Users,
} from 'lucide-react';
import type { Role } from '@/lib/types';

export interface NavItem {
  label: string;
  to: string;
  icon: LucideIcon;
  end?: boolean; // highlight only on an exact match
}

export const NAV_BY_ROLE: Record<Role, NavItem[]> = {
  ADMIN: [
    { label: 'Dashboard', to: '/admin', icon: LayoutDashboard, end: true },
    { label: 'Students', to: '/admin/students', icon: GraduationCap },
    { label: 'Teachers', to: '/admin/teachers', icon: Users },
    { label: 'Courses', to: '/admin/courses', icon: BookOpen },
  ],
  TEACHER: [{ label: 'My courses', to: '/teacher', icon: BookOpen }],
  STUDENT: [
    { label: 'Overview', to: '/student', icon: LayoutDashboard, end: true },
    { label: 'Attendance', to: '/student/attendance', icon: CalendarCheck },
    { label: 'Grades', to: '/student/grades', icon: NotebookPen },
  ],
};
