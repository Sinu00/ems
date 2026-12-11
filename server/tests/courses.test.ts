import request from 'supertest';
import { createApp } from '../src/app';
import { prisma } from '../src/lib/prisma';
import { ADMIN, STUDENT, TEACHER, loginAs } from './helpers';

const app = createApp();

let adminToken: string;
let teacherToken: string;
let studentToken: string;
let teacherId: string;
let courseId: string; // a course created by these tests, taught by the demo teacher
let studentIds: string[];

beforeAll(async () => {
  adminToken = await loginAs(app, ADMIN);
  teacherToken = await loginAs(app, TEACHER);
  studentToken = await loginAs(app, STUDENT);

  const teacher = await prisma.teacher.findFirstOrThrow({ where: { user: { email: TEACHER.email } } });
  teacherId = teacher.id;

  const students = await prisma.student.findMany({ take: 3, orderBy: { rollNumber: 'asc' } });
  studentIds = students.map((s) => s.id);
});

afterAll(async () => {
  await prisma.course.deleteMany({ where: { code: { startsWith: 'TEST' } } });
  await prisma.$disconnect();
});

const asAdmin = (req: request.Test) => req.set('Authorization', `Bearer ${adminToken}`);
const asTeacher = (req: request.Test) => req.set('Authorization', `Bearer ${teacherToken}`);
const asStudent = (req: request.Test) => req.set('Authorization', `Bearer ${studentToken}`);

describe('Courses (admin)', () => {
  it('lists courses with pagination metadata', async () => {
    const res = await asAdmin(request(app).get('/api/courses?page=1&limit=5&sortBy=code&order=asc'));

    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(5);
    expect(res.body.meta).toEqual({ page: 1, limit: 5, total: 8, totalPages: 2 });
  });

  it('searches by code or title', async () => {
    const res = await asAdmin(request(app).get('/api/courses?search=calculus'));

    expect(res.status).toBe(200);
    expect(res.body.data.map((c: { code: string }) => c.code)).toEqual(['MATH110']);
  });

  it('rejects an unknown sortBy with 400', async () => {
    const res = await asAdmin(request(app).get('/api/courses?sortBy=password'));
    expect(res.status).toBe(400);
    expect(res.body.error.details).toHaveProperty('sortBy');
  });

  it('creates a course assigned to a teacher', async () => {
    const res = await asAdmin(request(app).post('/api/courses')).send({
      code: 'test900',
      title: 'Testing Course',
      credits: 3,
      teacherId,
    });

    expect(res.status).toBe(201);
    expect(res.body.data).toMatchObject({ code: 'TEST900', title: 'Testing Course', studentCount: 0 });
    expect(res.body.data.teacher.id).toBe(teacherId);
    courseId = res.body.data.id;
  });

  it('rejects a duplicate course code with 409', async () => {
    const res = await asAdmin(request(app).post('/api/courses')).send({ code: 'TEST900', title: 'Again', credits: 3 });
    expect(res.status).toBe(409);
  });

  it('rejects invalid input with 400 and field details', async () => {
    const res = await asAdmin(request(app).post('/api/courses')).send({ code: 'X', credits: 0 });

    expect(res.status).toBe(400);
    expect(Object.keys(res.body.error.details)).toEqual(expect.arrayContaining(['code', 'title', 'credits']));
  });

  it('updates a course', async () => {
    const res = await asAdmin(request(app).patch(`/api/courses/${courseId}`)).send({ title: 'Testing Course II' });
    expect(res.status).toBe(200);
    expect(res.body.data.title).toBe('Testing Course II');
  });

  it('returns 404 for a course that does not exist', async () => {
    const res = await asAdmin(request(app).get('/api/courses/00000000-0000-4000-8000-000000000000'));
    expect(res.status).toBe(404);
  });

  it('does not let students list courses', async () => {
    const res = await asStudent(request(app).get('/api/courses'));
    expect(res.status).toBe(403);
  });
});

describe('Enrollments', () => {
  it('enrolls students and shows them in the roster', async () => {
    for (const studentId of studentIds) {
      await asAdmin(request(app).post(`/api/courses/${courseId}/enrollments`)).send({ studentId }).expect(201);
    }

    const res = await asAdmin(request(app).get(`/api/courses/${courseId}/students`));
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(studentIds.length);
  });

  it('rejects enrolling the same student twice with 409', async () => {
    const res = await asAdmin(request(app).post(`/api/courses/${courseId}/enrollments`)).send({
      studentId: studentIds[0],
    });
    expect(res.status).toBe(409);
  });
});

describe('Teacher access', () => {
  it('lets the owning teacher view the course and roster', async () => {
    await asTeacher(request(app).get(`/api/courses/${courseId}`)).expect(200);
    await asTeacher(request(app).get(`/api/courses/${courseId}/students`)).expect(200);
  });

  it("forbids a teacher from another teacher's course", async () => {
    const other = await prisma.course.findFirstOrThrow({ where: { code: 'MATH110' } });
    const res = await asTeacher(request(app).get(`/api/courses/${other.id}`));
    expect(res.status).toBe(403);
  });

  it('lists the teacher’s own courses with counts', async () => {
    const res = await asTeacher(request(app).get('/api/teachers/me/courses'));

    expect(res.status).toBe(200);
    const mine = res.body.data.find((c: { id: string }) => c.id === courseId);
    expect(mine).toMatchObject({ studentCount: studentIds.length });
  });
});

describe('Attendance', () => {
  const date = '2026-01-15';

  it('saves a sheet, and saving the same date again updates instead of duplicating', async () => {
    const first = await asTeacher(request(app).put(`/api/courses/${courseId}/attendance`)).send({
      date,
      records: studentIds.map((studentId) => ({ studentId, status: 'PRESENT' })),
    });
    expect(first.status).toBe(200);
    expect(first.body.data).toEqual({ saved: studentIds.length });

    await asTeacher(request(app).put(`/api/courses/${courseId}/attendance`))
      .send({ date, records: [{ studentId: studentIds[0], status: 'ABSENT' }] })
      .expect(200);

    const rows = await prisma.attendance.count({ where: { enrollment: { courseId }, date: new Date(`${date}T00:00:00Z`) } });
    expect(rows).toBe(studentIds.length);

    const sheet = await asTeacher(request(app).get(`/api/courses/${courseId}/attendance?date=${date}`));
    expect(sheet.status).toBe(200);
    const statuses = Object.fromEntries(
      sheet.body.data.records.map((r: { studentId: string; status: string }) => [r.studentId, r.status]),
    );
    expect(statuses[studentIds[0]]).toBe('ABSENT');
    expect(statuses[studentIds[1]]).toBe('PRESENT');
  });

  it('rejects a bad date with 400', async () => {
    const res = await asTeacher(request(app).put(`/api/courses/${courseId}/attendance`)).send({
      date: '2026-13-45',
      records: [{ studentId: studentIds[0], status: 'PRESENT' }],
    });
    expect(res.status).toBe(400);
  });

  it('does not let an admin mark attendance (owning teacher only)', async () => {
    const res = await asAdmin(request(app).put(`/api/courses/${courseId}/attendance`)).send({
      date,
      records: [{ studentId: studentIds[0], status: 'PRESENT' }],
    });
    expect(res.status).toBe(403);
  });
});

describe('Grades', () => {
  it('saves and updates an assessment', async () => {
    await asTeacher(request(app).put(`/api/courses/${courseId}/grades`))
      .send({ assessment: 'Midterm', maxScore: 50, records: studentIds.map((studentId) => ({ studentId, score: 40 })) })
      .expect(200);

    await asTeacher(request(app).put(`/api/courses/${courseId}/grades`))
      .send({ assessment: 'Midterm', maxScore: 50, records: [{ studentId: studentIds[0], score: 45 }] })
      .expect(200);

    const res = await asTeacher(request(app).get(`/api/courses/${courseId}/grades`));
    expect(res.status).toBe(200);
    expect(res.body.data.assessments).toEqual(['Midterm']);
    const first = res.body.data.students.find((s: { studentId: string }) => s.studentId === studentIds[0]);
    expect(first.grades).toEqual([{ assessment: 'Midterm', score: 45, maxScore: 50, percentage: 90 }]);
  });

  it('rejects a score higher than the max score with 400', async () => {
    const res = await asTeacher(request(app).put(`/api/courses/${courseId}/grades`)).send({
      assessment: 'Quiz',
      maxScore: 10,
      records: [{ studentId: studentIds[0], score: 11 }],
    });
    expect(res.status).toBe(400);
  });
});

describe('Unenroll and delete', () => {
  it('unenrolls a student (and their attendance and grades go with it)', async () => {
    await asAdmin(request(app).delete(`/api/courses/${courseId}/enrollments/${studentIds[2]}`)).expect(204);

    const roster = await asAdmin(request(app).get(`/api/courses/${courseId}/students`));
    expect(roster.body.data).toHaveLength(studentIds.length - 1);
  });

  it('deletes the course, then returns 404 for it', async () => {
    await asAdmin(request(app).delete(`/api/courses/${courseId}`)).expect(204);
    await asAdmin(request(app).get(`/api/courses/${courseId}`)).expect(404);

    const leftovers = await prisma.enrollment.count({ where: { courseId } });
    expect(leftovers).toBe(0);
  });
});
