import request from 'supertest';
import { createApp } from '../src/app';
import { prisma } from '../src/lib/prisma';
import { ADMIN, STUDENT, TEACHER, loginAs } from './helpers';

const app = createApp();

afterAll(async () => {
  await prisma.$disconnect();
});

describe('POST /api/auth/login', () => {
  it('returns an access token and sets an httpOnly refresh cookie', async () => {
    const res = await request(app).post('/api/auth/login').send(ADMIN);

    expect(res.status).toBe(200);
    expect(typeof res.body.data.accessToken).toBe('string');
    expect(res.body.data.user).toMatchObject({ email: ADMIN.email, role: 'ADMIN' });
    expect(res.body.data.user.passwordHash).toBeUndefined();

    const cookie = String(res.headers['set-cookie']);
    expect(cookie).toContain('refreshToken=');
    expect(cookie).toContain('HttpOnly');
  });

  it('rejects a wrong password with 401', async () => {
    const res = await request(app).post('/api/auth/login').send({ ...ADMIN, password: 'wrong-password' });

    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('UNAUTHORIZED');
  });

  it('rejects an invalid body with 400 and field details', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: 'not-an-email' });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    expect(res.body.error.details).toHaveProperty('email');
    expect(res.body.error.details).toHaveProperty('password');
  });
});

describe('GET /api/auth/me', () => {
  it('returns the logged-in user and role', async () => {
    const token = await loginAs(app, TEACHER);
    const res = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.data).toMatchObject({ email: TEACHER.email, role: 'TEACHER' });
    expect(res.body.data.teacherId).toBeTruthy();
  });

  it('returns 401 without a token', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
  });

  it('returns 401 with a forged token', async () => {
    const res = await request(app).get('/api/auth/me').set('Authorization', 'Bearer not.a.jwt');
    expect(res.status).toBe(401);
  });
});

describe('POST /api/auth/refresh and /logout', () => {
  it('issues a new access token from the refresh cookie', async () => {
    const agent = request.agent(app); // keeps cookies between requests, like a browser
    await agent.post('/api/auth/login').send(STUDENT).expect(200);

    const res = await agent.post('/api/auth/refresh');

    expect(res.status).toBe(200);
    expect(typeof res.body.data.accessToken).toBe('string');
  });

  it('returns 401 without a refresh cookie', async () => {
    const res = await request(app).post('/api/auth/refresh');
    expect(res.status).toBe(401);
  });

  it('logout clears the refresh cookie', async () => {
    const agent = request.agent(app);
    await agent.post('/api/auth/login').send(STUDENT).expect(200);

    const res = await agent.post('/api/auth/logout');
    expect(res.status).toBe(204);
    expect(String(res.headers['set-cookie'])).toMatch(/refreshToken=;.*Expires=Thu, 01 Jan 1970/);

    await agent.post('/api/auth/refresh').expect(401);
  });
});

describe('Role checks', () => {
  it('forbids a student from admin routes with 403', async () => {
    const token = await loginAs(app, STUDENT);
    const res = await request(app).get('/api/students').set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('FORBIDDEN');
  });

  it('forbids an admin from student-only routes with 403', async () => {
    const token = await loginAs(app, ADMIN);
    const res = await request(app).get('/api/students/me/grades').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(403);
  });
});
