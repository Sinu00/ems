// OpenAPI 3 description of the API, served by Swagger UI at /api/docs.
// Written by hand to keep it simple; schemas list the main fields, not every detail.

const bearer = [{ bearerAuth: [] }];

const idParam = (name = 'id') => ({ name, in: 'path', required: true, schema: { type: 'string', format: 'uuid' } });

const listParams = [
  { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
  { name: 'limit', in: 'query', schema: { type: 'integer', default: 10, maximum: 100 } },
  { name: 'search', in: 'query', schema: { type: 'string' } },
  { name: 'sortBy', in: 'query', schema: { type: 'string' } },
  { name: 'order', in: 'query', schema: { type: 'string', enum: ['asc', 'desc'] } },
];

const jsonBody = (schemaRef: string) => ({
  required: true,
  content: { 'application/json': { schema: { $ref: `#/components/schemas/${schemaRef}` } } },
});

const ok = { description: 'OK' };
const created = { description: 'Created' };
const noContent = { description: 'No content' };
const errors = {
  400: { $ref: '#/components/responses/Error' },
  401: { $ref: '#/components/responses/Error' },
  403: { $ref: '#/components/responses/Error' },
  404: { $ref: '#/components/responses/Error' },
};

export const openApiSpec = {
  openapi: '3.0.3',
  info: {
    title: 'EMS API',
    version: '1.0.0',
    description:
      'Education Management System. Log in with POST /auth/login, copy the accessToken, then click Authorize.',
  },
  servers: [{ url: '/api' }],
  tags: [
    { name: 'Auth' },
    { name: 'Dashboard' },
    { name: 'Students' },
    { name: 'Teachers' },
    { name: 'Courses' },
    { name: 'Enrollments' },
    { name: 'Attendance' },
    { name: 'Grades' },
  ],
  components: {
    securitySchemes: {
      bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
    },
    responses: {
      Error: {
        description: 'Error',
        content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } },
      },
    },
    schemas: {
      Error: {
        type: 'object',
        properties: {
          error: {
            type: 'object',
            properties: {
              code: { type: 'string', example: 'VALIDATION_ERROR' },
              message: { type: 'string', example: 'Invalid request' },
              details: { type: 'object', additionalProperties: true },
            },
          },
        },
      },
      LoginInput: {
        type: 'object',
        required: ['email', 'password'],
        properties: {
          email: { type: 'string', example: 'admin@ems.dev' },
          password: { type: 'string', example: 'Admin@123' },
        },
      },
      StudentInput: {
        type: 'object',
        required: ['name', 'email', 'password', 'rollNumber'],
        properties: {
          name: { type: 'string' },
          email: { type: 'string' },
          password: { type: 'string', minLength: 8 },
          rollNumber: { type: 'string' },
          dateOfBirth: { type: 'string', format: 'date' },
          phone: { type: 'string' },
          guardianName: { type: 'string' },
          yearOfStudy: { type: 'integer', minimum: 1, maximum: 6 },
        },
      },
      TeacherInput: {
        type: 'object',
        required: ['name', 'email', 'password', 'employeeId', 'department'],
        properties: {
          name: { type: 'string' },
          email: { type: 'string' },
          password: { type: 'string', minLength: 8 },
          employeeId: { type: 'string' },
          department: { type: 'string' },
          phone: { type: 'string' },
        },
      },
      CourseInput: {
        type: 'object',
        required: ['code', 'title', 'credits'],
        properties: {
          code: { type: 'string', example: 'CS101' },
          title: { type: 'string' },
          description: { type: 'string' },
          credits: { type: 'integer', minimum: 1, maximum: 10 },
          teacherId: { type: 'string', format: 'uuid', nullable: true },
        },
      },
      EnrollInput: {
        type: 'object',
        required: ['studentId'],
        properties: { studentId: { type: 'string', format: 'uuid' } },
      },
      AttendanceInput: {
        type: 'object',
        required: ['date', 'records'],
        properties: {
          date: { type: 'string', format: 'date' },
          records: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                studentId: { type: 'string', format: 'uuid' },
                status: { type: 'string', enum: ['PRESENT', 'ABSENT', 'LATE'] },
              },
            },
          },
        },
      },
      GradesInput: {
        type: 'object',
        required: ['assessment', 'maxScore', 'records'],
        properties: {
          assessment: { type: 'string', example: 'Midterm' },
          maxScore: { type: 'number', example: 100 },
          records: {
            type: 'array',
            items: {
              type: 'object',
              properties: { studentId: { type: 'string', format: 'uuid' }, score: { type: 'number' } },
            },
          },
        },
      },
    },
  },
  paths: {
    '/auth/login': {
      post: {
        tags: ['Auth'],
        summary: 'Log in; returns an access token and sets the refresh cookie',
        requestBody: jsonBody('LoginInput'),
        responses: { 200: ok, 400: errors[400], 401: errors[401], 429: { description: 'Too many attempts' } },
      },
    },
    '/auth/refresh': {
      post: { tags: ['Auth'], summary: 'New access token from the refresh cookie', responses: { 200: ok, 401: errors[401] } },
    },
    '/auth/logout': { post: { tags: ['Auth'], summary: 'Clear the refresh cookie', responses: { 204: noContent } } },
    '/auth/me': { get: { tags: ['Auth'], summary: 'Current user', security: bearer, responses: { 200: ok, 401: errors[401] } } },

    '/dashboard/stats': {
      get: { tags: ['Dashboard'], summary: 'Totals and chart data (admin)', security: bearer, responses: { 200: ok, ...errors } },
    },

    '/students': {
      get: { tags: ['Students'], summary: 'List students (admin)', security: bearer, parameters: listParams, responses: { 200: ok, ...errors } },
      post: { tags: ['Students'], summary: 'Create student and login (admin)', security: bearer, requestBody: jsonBody('StudentInput'), responses: { 201: created, 409: errors[400], ...errors } },
    },
    '/students/{id}': {
      get: { tags: ['Students'], summary: 'Student with enrollments (admin)', security: bearer, parameters: [idParam()], responses: { 200: ok, ...errors } },
      patch: { tags: ['Students'], summary: 'Update student (admin)', security: bearer, parameters: [idParam()], requestBody: jsonBody('StudentInput'), responses: { 200: ok, ...errors } },
      delete: { tags: ['Students'], summary: 'Delete student (admin)', security: bearer, parameters: [idParam()], responses: { 204: noContent, ...errors } },
    },
    '/students/me/courses': { get: { tags: ['Students'], summary: 'My courses (student)', security: bearer, responses: { 200: ok, ...errors } } },
    '/students/me/attendance': { get: { tags: ['Students'], summary: 'My attendance % and history (student)', security: bearer, responses: { 200: ok, ...errors } } },
    '/students/me/grades': { get: { tags: ['Students'], summary: 'My grades and overall average (student)', security: bearer, responses: { 200: ok, ...errors } } },

    '/teachers': {
      get: { tags: ['Teachers'], summary: 'List teachers (admin)', security: bearer, parameters: listParams, responses: { 200: ok, ...errors } },
      post: { tags: ['Teachers'], summary: 'Create teacher and login (admin)', security: bearer, requestBody: jsonBody('TeacherInput'), responses: { 201: created, ...errors } },
    },
    '/teachers/{id}': {
      get: { tags: ['Teachers'], summary: 'Teacher with courses (admin)', security: bearer, parameters: [idParam()], responses: { 200: ok, ...errors } },
      patch: { tags: ['Teachers'], summary: 'Update teacher (admin)', security: bearer, parameters: [idParam()], requestBody: jsonBody('TeacherInput'), responses: { 200: ok, ...errors } },
      delete: { tags: ['Teachers'], summary: 'Delete teacher (admin)', security: bearer, parameters: [idParam()], responses: { 204: noContent, ...errors } },
    },
    '/teachers/me/courses': { get: { tags: ['Teachers'], summary: 'My courses with student count and average grade (teacher)', security: bearer, responses: { 200: ok, ...errors } } },

    '/courses': {
      get: { tags: ['Courses'], summary: 'List courses (admin)', security: bearer, parameters: listParams, responses: { 200: ok, ...errors } },
      post: { tags: ['Courses'], summary: 'Create course (admin)', security: bearer, requestBody: jsonBody('CourseInput'), responses: { 201: created, ...errors } },
    },
    '/courses/{id}': {
      get: { tags: ['Courses'], summary: 'Course detail (admin or owning teacher)', security: bearer, parameters: [idParam()], responses: { 200: ok, ...errors } },
      patch: { tags: ['Courses'], summary: 'Update course / assign teacher (admin)', security: bearer, parameters: [idParam()], requestBody: jsonBody('CourseInput'), responses: { 200: ok, ...errors } },
      delete: { tags: ['Courses'], summary: 'Delete course (admin)', security: bearer, parameters: [idParam()], responses: { 204: noContent, ...errors } },
    },
    '/courses/{id}/students': {
      get: { tags: ['Courses'], summary: 'Roster (admin or owning teacher)', security: bearer, parameters: [idParam()], responses: { 200: ok, ...errors } },
    },
    '/courses/{courseId}/enrollments': {
      post: { tags: ['Enrollments'], summary: 'Enroll a student (admin)', security: bearer, parameters: [idParam('courseId')], requestBody: jsonBody('EnrollInput'), responses: { 201: created, ...errors } },
    },
    '/courses/{courseId}/enrollments/{studentId}': {
      delete: { tags: ['Enrollments'], summary: 'Unenroll a student (admin)', security: bearer, parameters: [idParam('courseId'), idParam('studentId')], responses: { 204: noContent, ...errors } },
    },
    '/courses/{courseId}/attendance': {
      get: {
        tags: ['Attendance'],
        summary: 'Attendance sheet for a date (owning teacher)',
        security: bearer,
        parameters: [idParam('courseId'), { name: 'date', in: 'query', required: true, schema: { type: 'string', format: 'date' } }],
        responses: { 200: ok, ...errors },
      },
      put: { tags: ['Attendance'], summary: 'Save the whole sheet; upserts (owning teacher)', security: bearer, parameters: [idParam('courseId')], requestBody: jsonBody('AttendanceInput'), responses: { 200: ok, ...errors } },
    },
    '/courses/{courseId}/grades': {
      get: { tags: ['Grades'], summary: 'Gradebook (owning teacher)', security: bearer, parameters: [idParam('courseId')], responses: { 200: ok, ...errors } },
      put: { tags: ['Grades'], summary: 'Save one assessment; upserts (owning teacher)', security: bearer, parameters: [idParam('courseId')], requestBody: jsonBody('GradesInput'), responses: { 200: ok, ...errors } },
    },
  },
};
