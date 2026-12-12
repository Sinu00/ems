// All routes. Each role's pages sit behind <ProtectedRoute role=...> and inside the <AppShell> layout.
import { Navigate, Route, Routes } from 'react-router';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { AppShell } from '@/components/layout/AppShell';
import { HOME_BY_ROLE, useAuth } from '@/context/AuthContext';
import { LoginPage } from '@/features/auth/LoginPage';
import { NotFoundPage } from '@/features/auth/NotFoundPage';
import { DashboardPage } from '@/features/dashboard/DashboardPage';
import { StudentsPage } from '@/features/students/StudentsPage';
import { TeachersPage } from '@/features/teachers/TeachersPage';
import { MyCoursesPage } from '@/features/teachers/MyCoursesPage';
import { CoursesPage } from '@/features/courses/CoursesPage';
import { CourseDetailPage } from '@/features/courses/CourseDetailPage';
import { AttendancePage } from '@/features/attendance/AttendancePage';
import { GradebookPage } from '@/features/grades/GradebookPage';
import { StudentOverviewPage } from '@/features/student-portal/StudentOverviewPage';
import { StudentAttendancePage } from '@/features/student-portal/StudentAttendancePage';
import { StudentGradesPage } from '@/features/student-portal/StudentGradesPage';

// "/" sends each user to their own home page.
function HomeRedirect() {
  const { user } = useAuth();
  return <Navigate to={user ? HOME_BY_ROLE[user.role] : '/login'} replace />;
}

export function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      <Route element={<ProtectedRoute />}>
        <Route index element={<HomeRedirect />} />
      </Route>

      <Route element={<ProtectedRoute role="ADMIN" />}>
        <Route element={<AppShell />}>
          <Route path="/admin" element={<DashboardPage />} />
          <Route path="/admin/students" element={<StudentsPage />} />
          <Route path="/admin/teachers" element={<TeachersPage />} />
          <Route path="/admin/courses" element={<CoursesPage />} />
          <Route path="/admin/courses/:id" element={<CourseDetailPage />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute role="TEACHER" />}>
        <Route element={<AppShell />}>
          <Route path="/teacher" element={<MyCoursesPage />} />
          <Route path="/teacher/courses/:id/attendance" element={<AttendancePage />} />
          <Route path="/teacher/courses/:id/grades" element={<GradebookPage />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute role="STUDENT" />}>
        <Route element={<AppShell />}>
          <Route path="/student" element={<StudentOverviewPage />} />
          <Route path="/student/attendance" element={<StudentAttendancePage />} />
          <Route path="/student/grades" element={<StudentGradesPage />} />
        </Route>
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
