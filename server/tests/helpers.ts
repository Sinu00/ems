import request from 'supertest';
import type { Express } from 'express';

export const ADMIN = { email: 'admin@ems.dev', password: 'Admin@123' };
export const TEACHER = { email: 'teacher@ems.dev', password: 'Teacher@123' };
export const STUDENT = { email: 'student@ems.dev', password: 'Student@123' };

// Logs in and returns the access token.
export async function loginAs(app: Express, account: { email: string; password: string }): Promise<string> {
  const res = await request(app).post('/api/auth/login').send(account);
  if (res.status !== 200) {
    throw new Error(`Login failed for ${account.email}: ${res.status} ${JSON.stringify(res.body)}`);
  }
  return res.body.data.accessToken;
}
