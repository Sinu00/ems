// Fills the database with realistic demo data. Safe to run repeatedly: it wipes the tables first.
//   npm run db:seed
//
// 1 admin, 6 teachers, 40 students, 8 courses, enrollments,
// 30 days of attendance (weekdays) and 3 graded assessments per course.
// A fixed random seed makes every run produce the same data.
import bcrypt from 'bcrypt';
import { PrismaClient, type AttendanceStatus } from '@prisma/client';

const prisma = new PrismaClient();

// ---------- Deterministic random numbers ----------
let randomState = 20261212;
function random(): number {
  // mulberry32: tiny, repeatable pseudo-random generator
  randomState = (randomState + 0x6d2b79f5) | 0;
  let t = randomState;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
function randomInt(min: number, max: number): number {
  return Math.floor(random() * (max - min + 1)) + min;
}
function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// ---------- Source data ----------
const TEACHERS = [
  { name: 'Sarah Mitchell', email: 'teacher@ems.dev', department: 'Computer Science' },
  { name: 'David Okafor', email: 'david.okafor@ems.dev', department: 'Mathematics' },
  { name: 'Priya Raman', email: 'priya.raman@ems.dev', department: 'Physics' },
  { name: 'Lucas Fernandes', email: 'lucas.fernandes@ems.dev', department: 'English' },
  { name: 'Hannah Schmidt', email: 'hannah.schmidt@ems.dev', department: 'Business' },
  { name: 'Omar Haddad', email: 'omar.haddad@ems.dev', department: 'Chemistry' },
];

// teacherIndex points into TEACHERS. Sarah (the demo teacher) teaches two courses.
const COURSES = [
  {
    code: 'CS101',
    title: 'Introduction to Programming',
    credits: 4,
    teacherIndex: 0,
    description: 'Variables, loops, functions and basic debugging in Python. Weekly lab on Thursdays.',
  },
  {
    code: 'CS201',
    title: 'Data Structures and Algorithms',
    credits: 4,
    teacherIndex: 0,
    description: 'Lists, trees, hash tables and graphs, and how to reason about running time. Needs CS101.',
  },
  {
    code: 'MATH110',
    title: 'Calculus I',
    credits: 3,
    teacherIndex: 1,
    description: 'Limits, derivatives and an introduction to integration.',
  },
  {
    code: 'MATH210',
    title: 'Linear Algebra',
    credits: 3,
    teacherIndex: 1,
    description: 'Vectors, matrices, linear systems and eigenvalues.',
  },
  {
    code: 'PHY101',
    title: 'Physics: Mechanics',
    credits: 4,
    teacherIndex: 2,
    description: "Motion, forces, energy and momentum, with a fortnightly lab report.",
  },
  {
    code: 'ENG101',
    title: 'Academic Writing',
    credits: 2,
    teacherIndex: 3,
    description: 'Structuring an argument, citing sources and editing your own work.',
  },
  {
    code: 'BUS120',
    title: 'Principles of Management',
    credits: 3,
    teacherIndex: 4,
    description: 'Planning, organising and leading teams, taught through case studies.',
  },
  {
    code: 'CHEM101',
    title: 'General Chemistry',
    credits: 4,
    teacherIndex: 5,
    description: 'Atoms, bonding, reactions and stoichiometry. Lab coat and goggles required.',
  },
];

const FIRST_NAMES = [
  'Aisha', 'Ben', 'Chloe', 'Daniel', 'Elena', 'Farhan', 'Grace', 'Hiro', 'Isabel', 'James',
  'Kavya', 'Liam', 'Maya', 'Noah', 'Olivia', 'Pedro', 'Quinn', 'Rania', 'Samuel', 'Tara',
  'Umar', 'Valentina', 'William', 'Ximena', 'Yusuf', 'Zara', 'Arjun', 'Bianca', 'Connor', 'Divya',
  'Ethan', 'Fatima', 'Gabriel', 'Hana', 'Ivan', 'Julia', 'Kofi', 'Leila', 'Mateo', 'Nadia',
];
const LAST_NAMES = [
  'Khan', 'Carter', 'Dubois', 'Kim', 'Rossi', 'Ahmed', 'Nguyen', 'Tanaka', 'Garcia', 'Walker',
  'Iyer', 'OBrien', 'Patel', 'Fischer', 'Brown', 'Silva', 'Murphy', 'Saleh', 'Mensah', 'Singh',
];

const ASSESSMENTS = [
  { name: 'Assignment 1', maxScore: 20 },
  { name: 'Quiz 1', maxScore: 10 },
  { name: 'Midterm', maxScore: 100 },
];

const ATTENDANCE_DAYS = 30;

function dateOnlyUtc(daysAgo: number): Date {
  const today = new Date();
  return new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() - daysAgo));
}

async function main() {
  console.log('Clearing existing data...');
  await prisma.attendance.deleteMany();
  await prisma.grade.deleteMany();
  await prisma.enrollment.deleteMany();
  await prisma.course.deleteMany();
  await prisma.student.deleteMany();
  await prisma.teacher.deleteMany();
  await prisma.user.deleteMany();

  // Hash each demo password once; all accounts of a role share it.
  const [adminHash, teacherHash, studentHash] = await Promise.all([
    bcrypt.hash('Admin@123', 10),
    bcrypt.hash('Teacher@123', 10),
    bcrypt.hash('Student@123', 10),
  ]);

  console.log('Creating admin...');
  await prisma.user.create({
    data: { email: 'admin@ems.dev', name: 'Admin User', passwordHash: adminHash, role: 'ADMIN' },
  });

  console.log('Creating teachers...');
  const teachers = [];
  for (const [index, t] of TEACHERS.entries()) {
    const teacher = await prisma.teacher.create({
      data: {
        employeeId: `T-${String(index + 1).padStart(3, '0')}`,
        department: t.department,
        phone: `+1-555-01${String(index + 10)}`,
        user: { create: { email: t.email, name: t.name, passwordHash: teacherHash, role: 'TEACHER' } },
      },
    });
    teachers.push(teacher);
  }

  console.log('Creating students...');
  const students = [];
  for (let i = 0; i < 40; i++) {
    const firstName = FIRST_NAMES[i];
    const lastName = LAST_NAMES[i % LAST_NAMES.length];
    // The first student is the demo login.
    const email = i === 0 ? 'student@ems.dev' : `${firstName}.${lastName}`.toLowerCase() + '@ems.dev';
    const yearOfStudy = (i % 4) + 1;

    const student = await prisma.student.create({
      data: {
        rollNumber: `EMS-${String(i + 1).padStart(3, '0')}`,
        dateOfBirth: new Date(Date.UTC(2007 - yearOfStudy, randomInt(0, 11), randomInt(1, 28))),
        phone: `+1-555-02${String(i + 10).padStart(2, '0')}`,
        guardianName: `${FIRST_NAMES[(i + 7) % FIRST_NAMES.length]} ${lastName}`,
        yearOfStudy,
        user: { create: { email, name: `${firstName} ${lastName}`, passwordHash: studentHash, role: 'STUDENT' } },
      },
    });
    students.push(student);
  }

  console.log('Creating courses...');
  const courses = [];
  for (const c of COURSES) {
    const course = await prisma.course.create({
      data: {
        code: c.code,
        title: c.title,
        credits: c.credits,
        description: c.description,
        teacherId: teachers[c.teacherIndex].id,
      },
    });
    courses.push(course);
  }

  console.log('Enrolling students...');
  // Each student takes 3 or 4 courses. The demo student always takes CS101 (the demo teacher's course).
  const enrollmentRows: { studentId: string; courseId: string }[] = [];
  for (const [index, student] of students.entries()) {
    let picked = shuffle(courses).slice(0, randomInt(3, 4));
    if (index === 0 && !picked.some((c) => c.code === 'CS101')) {
      picked = [courses[0], ...picked.slice(1)];
    }
    for (const course of picked) {
      enrollmentRows.push({ studentId: student.id, courseId: course.id });
    }
  }
  await prisma.enrollment.createMany({ data: enrollmentRows });
  const enrollments = await prisma.enrollment.findMany();

  // Each student gets a fixed "diligence" so their attendance and grades look consistent.
  const diligence = new Map(students.map((s) => [s.id, 0.65 + random() * 0.33]));

  console.log('Creating attendance (weekdays, last 30 days)...');
  const attendanceRows: { enrollmentId: string; date: Date; status: AttendanceStatus }[] = [];
  for (let daysAgo = ATTENDANCE_DAYS - 1; daysAgo >= 0; daysAgo--) {
    const date = dateOnlyUtc(daysAgo);
    const weekday = date.getUTCDay();
    if (weekday === 0 || weekday === 6) continue; // no classes at the weekend

    for (const enrollment of enrollments) {
      const roll = random();
      const presentChance = diligence.get(enrollment.studentId)! + 0.05;
      const status: AttendanceStatus = roll < presentChance ? 'PRESENT' : roll < presentChance + 0.07 ? 'LATE' : 'ABSENT';
      attendanceRows.push({ enrollmentId: enrollment.id, date, status });
    }
  }
  await prisma.attendance.createMany({ data: attendanceRows });

  console.log('Creating grades...');
  const gradeRows: { enrollmentId: string; assessment: string; score: number; maxScore: number }[] = [];
  for (const enrollment of enrollments) {
    for (const a of ASSESSMENTS) {
      const base = diligence.get(enrollment.studentId)! - 0.05 + random() * 0.15;
      const ratio = Math.min(1, Math.max(0.3, base));
      const score = Math.round(ratio * a.maxScore * 2) / 2; // nearest 0.5
      gradeRows.push({ enrollmentId: enrollment.id, assessment: a.name, score, maxScore: a.maxScore });
    }
  }
  await prisma.grade.createMany({ data: gradeRows });

  console.log(
    `Done: 1 admin, ${teachers.length} teachers, ${students.length} students, ${courses.length} courses, ` +
      `${enrollments.length} enrollments, ${attendanceRows.length} attendance records, ${gradeRows.length} grades.`,
  );
  console.log('Demo logins: admin@ems.dev / Admin@123, teacher@ems.dev / Teacher@123, student@ems.dev / Student@123');
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
