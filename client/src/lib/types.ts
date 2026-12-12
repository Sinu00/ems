// Shapes of the data the API returns (the client-side DTOs).

export type Role = 'ADMIN' | 'TEACHER' | 'STUDENT';
export type AttendanceStatus = 'PRESENT' | 'ABSENT' | 'LATE';

export interface User {
  id: string;
  email: string;
  name: string;
  role: Role;
  studentId: string | null;
  teacherId: string | null;
}

export interface PageMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface Paginated<T> {
  data: T[];
  meta: PageMeta;
}

// Query string for every list endpoint.
export interface ListParams {
  page: number;
  limit: number;
  search?: string;
  sortBy?: string;
  order?: 'asc' | 'desc';
}

export interface Student {
  id: string;
  userId: string;
  name: string;
  email: string;
  rollNumber: string;
  dateOfBirth: string | null;
  phone: string | null;
  guardianName: string | null;
  yearOfStudy: number;
  createdAt: string;
}

export interface StudentDetail extends Student {
  enrollments: {
    enrollmentId: string;
    enrolledAt: string;
    course: { id: string; code: string; title: string; credits: number; teacherName: string | null };
  }[];
}

export interface Teacher {
  id: string;
  userId: string;
  name: string;
  email: string;
  employeeId: string;
  department: string;
  phone: string | null;
  createdAt: string;
}

export interface TeacherDetail extends Teacher {
  courses: { id: string; code: string; title: string; credits: number; studentCount: number }[];
}

export interface Course {
  id: string;
  code: string;
  title: string;
  description: string | null;
  credits: number;
  teacher: { id: string; name: string } | null;
  studentCount: number;
  createdAt: string;
}

export interface RosterEntry {
  enrollmentId: string;
  studentId: string;
  name: string;
  email: string;
  rollNumber: string;
  yearOfStudy: number;
  enrolledAt: string;
}

export interface TeacherCourse {
  id: string;
  code: string;
  title: string;
  description: string | null;
  credits: number;
  studentCount: number;
  averageGrade: number | null;
}

export interface DashboardStats {
  totals: { students: number; teachers: number; courses: number; activeEnrollments: number };
  enrollmentsPerCourse: { courseId: string; code: string; title: string; enrollments: number }[];
  attendanceTrend: { date: string; present: number; late: number; absent: number; total: number; rate: number | null }[];
}

export interface AttendanceSheet {
  date: string;
  records: { studentId: string; name: string; rollNumber: string; status: AttendanceStatus | null }[];
}

export interface GradeEntry {
  assessment: string;
  score: number;
  maxScore: number;
  percentage: number | null;
}

export interface Gradebook {
  assessments: string[];
  students: { studentId: string; name: string; rollNumber: string; grades: GradeEntry[] }[];
}

export interface MyCourse {
  id: string;
  code: string;
  title: string;
  description: string | null;
  credits: number;
  teacherName: string | null;
  enrolledAt: string;
}

export interface MyAttendance {
  overallPercentage: number | null;
  courses: {
    courseId: string;
    code: string;
    title: string;
    total: number;
    present: number;
    late: number;
    absent: number;
    percentage: number | null;
    history: { date: string; status: AttendanceStatus }[];
  }[];
}

export interface MyGrades {
  overallAverage: number | null;
  courses: {
    courseId: string;
    code: string;
    title: string;
    credits: number;
    grades: GradeEntry[];
    averagePercentage: number | null;
  }[];
}
