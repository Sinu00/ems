// Builds the top-bar breadcrumbs from the current URL, e.g. /admin/courses/<id> -> Admin › Courses › Course
export interface Crumb {
  label: string;
  to?: string; // a link, unless it is the current page or not a page of its own
}

const LABELS: Record<string, string> = {
  admin: 'Admin',
  teacher: 'Teacher',
  student: 'Student',
  students: 'Students',
  teachers: 'Teachers',
  courses: 'Courses',
  attendance: 'Attendance',
  grades: 'Grades',
};

// URLs that are real pages, so their crumbs can be links.
const PAGES = new Set([
  '/admin',
  '/admin/students',
  '/admin/teachers',
  '/admin/courses',
  '/teacher',
  '/student',
  '/student/attendance',
  '/student/grades',
]);

const UUID = /^[0-9a-f-]{36}$/i;

export function getBreadcrumbs(pathname: string): Crumb[] {
  const segments = pathname.split('/').filter(Boolean);
  const crumbs: Crumb[] = [];
  let path = '';

  segments.forEach((segment, index) => {
    path += `/${segment}`;
    if (path === '/teacher/courses') return; // not a page; the teacher's course list is /teacher

    const isLast = index === segments.length - 1;
    const isPage = PAGES.has(path) || (UUID.test(segment) && path.startsWith('/admin/courses/'));
    crumbs.push({
      label: UUID.test(segment) ? 'Course' : (LABELS[segment] ?? segment),
      to: isPage && !isLast ? path : undefined,
    });
  });

  return crumbs;
}
