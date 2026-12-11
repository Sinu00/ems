// End-to-end smoke test against a RUNNING server (npm run dev / npm start) and the seeded dev database.
//   npm run smoke                       (defaults to http://localhost:4000/api)
//   API_URL=http://host:4000/api npm run smoke
//
// Walks through each role's main flow with real HTTP calls. Anything it creates is deleted at the end.

const API_URL = process.env.API_URL ?? 'http://localhost:4000/api';

let passed = 0;

function check(condition: unknown, label: string): void {
  if (!condition) {
    throw new Error(`FAILED: ${label}`);
  }
  passed++;
  console.log(`  ok  ${label}`);
}

async function call(method: string, path: string, token?: string, body?: unknown) {
  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const isJson = res.headers.get('content-type')?.includes('application/json');
  const json: any = isJson ? await res.json() : null; // e.g. Swagger UI returns HTML, not JSON
  return { status: res.status, body: json, headers: res.headers };
}

async function login(email: string, password: string) {
  const res = await call('POST', '/auth/login', undefined, { email, password });
  check(res.status === 200, `login as ${email}`);
  return res.body.data.accessToken as string;
}

async function main() {
  console.log(`Smoke testing ${API_URL}\n`);
  const suffix = Date.now().toString().slice(-6);
  let studentId: string | undefined;
  let courseId: string | undefined;
  let adminToken = '';

  try {
    console.log('Public');
    check((await call('GET', '/health')).status === 200, 'GET /health');
    check((await call('GET', '/docs/')).status === 200, 'GET /docs (Swagger UI)');
    check((await call('GET', '/students')).status === 401, 'protected route without token -> 401');

    console.log('\nAdmin');
    adminToken = await login('admin@ems.dev', 'Admin@123');
    const me = await call('GET', '/auth/me', adminToken);
    check(me.body.data.role === 'ADMIN', 'GET /auth/me returns ADMIN');

    const stats = await call('GET', '/dashboard/stats', adminToken);
    check(stats.status === 200 && stats.body.data.totals.students >= 40, 'GET /dashboard/stats totals');
    check(stats.body.data.enrollmentsPerCourse.length === 8, 'dashboard: enrollments per course');
    check(stats.body.data.attendanceTrend.length > 0, 'dashboard: 30-day attendance trend');

    const studentList = await call('GET', '/students?page=1&limit=10&sortBy=name&order=asc', adminToken);
    check(studentList.status === 200 && studentList.body.data.length === 10, 'GET /students page of 10');
    check(studentList.body.meta.total >= 40 && studentList.body.meta.totalPages >= 4, 'students pagination meta');

    const teacherList = await call('GET', '/teachers?search=sarah', adminToken);
    check(teacherList.body.data.length === 1, 'GET /teachers?search=sarah finds the demo teacher');
    const sarahId = teacherList.body.data[0].id;

    const newStudent = await call('POST', '/students', adminToken, {
      name: 'Smoke Test Student',
      email: `smoke.${suffix}@ems.dev`,
      password: 'Smoke@1234',
      rollNumber: `SMOKE-${suffix}`,
      yearOfStudy: 2,
    });
    check(newStudent.status === 201, 'POST /students creates a student');
    studentId = newStudent.body.data.id;

    const dup = await call('POST', '/students', adminToken, {
      name: 'Duplicate',
      email: `smoke.${suffix}@ems.dev`,
      password: 'Smoke@1234',
      rollNumber: `SMOKE-${suffix}-B`,
    });
    check(dup.status === 409, 'duplicate email -> 409');

    const patched = await call('PATCH', `/students/${studentId}`, adminToken, { phone: '+1-555-9999' });
    check(patched.status === 200 && patched.body.data.phone === '+1-555-9999', 'PATCH /students/:id');

    const newCourse = await call('POST', '/courses', adminToken, {
      code: `SMK${suffix}`,
      title: 'Smoke Testing 101',
      credits: 2,
      teacherId: sarahId,
    });
    check(newCourse.status === 201, 'POST /courses creates a course assigned to the demo teacher');
    courseId = newCourse.body.data.id;

    const enroll = await call('POST', `/courses/${courseId}/enrollments`, adminToken, { studentId });
    check(enroll.status === 201, 'POST /courses/:id/enrollments');
    const enrollAgain = await call('POST', `/courses/${courseId}/enrollments`, adminToken, { studentId });
    check(enrollAgain.status === 409, 'enrolling twice -> 409');

    const detail = await call('GET', `/students/${studentId}`, adminToken);
    check(detail.body.data.enrollments.length === 1, 'GET /students/:id shows the enrollment');

    console.log('\nTeacher');
    const teacherToken = await login('teacher@ems.dev', 'Teacher@123');
    const myCourses = await call('GET', '/teachers/me/courses', teacherToken);
    check(myCourses.body.data.some((c: { id: string }) => c.id === courseId), 'GET /teachers/me/courses includes new course');

    const roster = await call('GET', `/courses/${courseId}/students`, teacherToken);
    check(roster.status === 200 && roster.body.data.length === 1, 'GET /courses/:id/students roster');

    const today = new Date().toISOString().slice(0, 10);
    const mark = await call('PUT', `/courses/${courseId}/attendance`, teacherToken, {
      date: today,
      records: [{ studentId, status: 'LATE' }],
    });
    check(mark.status === 200 && mark.body.data.saved === 1, 'PUT /courses/:id/attendance');
    const sheet = await call('GET', `/courses/${courseId}/attendance?date=${today}`, teacherToken);
    check(sheet.body.data.records[0].status === 'LATE', 'GET /courses/:id/attendance reads it back');

    const grade = await call('PUT', `/courses/${courseId}/grades`, teacherToken, {
      assessment: 'Assignment 1',
      maxScore: 20,
      records: [{ studentId, score: 17 }],
    });
    check(grade.status === 200, 'PUT /courses/:id/grades');
    const book = await call('GET', `/courses/${courseId}/grades`, teacherToken);
    check(book.body.data.students[0].grades[0].percentage === 85, 'GET /courses/:id/grades gradebook');

    const otherCourse = (await call('GET', '/courses?search=MATH110', adminToken)).body.data[0];
    const forbidden = await call('GET', `/courses/${otherCourse.id}/students`, teacherToken);
    check(forbidden.status === 403, "another teacher's course -> 403");

    console.log('\nStudent');
    const studentToken = await login(`smoke.${suffix}@ems.dev`, 'Smoke@1234');
    const courses = await call('GET', '/students/me/courses', studentToken);
    check(courses.body.data[0].teacherName === 'Sarah Mitchell', 'GET /students/me/courses');
    const attendance = await call('GET', '/students/me/attendance', studentToken);
    check(attendance.body.data.courses[0].percentage === 100, 'GET /students/me/attendance (late counts as attended)');
    const grades = await call('GET', '/students/me/grades', studentToken);
    check(grades.body.data.overallAverage === 85, 'GET /students/me/grades overall average');

    const demoStudentToken = await login('student@ems.dev', 'Student@123');
    const demoGrades = await call('GET', '/students/me/grades', demoStudentToken);
    check(demoGrades.body.data.courses.length >= 3, 'seeded demo student has courses and grades');
    check((await call('GET', '/dashboard/stats', demoStudentToken)).status === 403, 'student on admin route -> 403');
  } finally {
    console.log('\nCleanup');
    if (courseId) {
      check((await call('DELETE', `/courses/${courseId}`, adminToken)).status === 204, 'DELETE /courses/:id');
    }
    if (studentId) {
      check((await call('DELETE', `/students/${studentId}`, adminToken)).status === 204, 'DELETE /students/:id');
    }
  }

  console.log(`\nAll ${passed} checks passed.`);
}

main().catch((error) => {
  console.error(`\n${error instanceof Error ? error.message : error}`);
  process.exit(1);
});
