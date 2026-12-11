// Login, token issuing and "who am I". No HTTP code in here.
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import type { Role } from '@prisma/client';
import { prisma } from '../../lib/prisma';
import { env } from '../../config/env';
import { ApiError } from '../../utils/ApiError';
import type { LoginInput } from './auth.schema';

export const ACCESS_TOKEN_TTL = '15m';
export const REFRESH_TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

function signAccessToken(userId: string, role: Role) {
  return jwt.sign({ sub: userId, role }, env.JWT_ACCESS_SECRET, { expiresIn: ACCESS_TOKEN_TTL });
}

function signRefreshToken(userId: string) {
  return jwt.sign({ sub: userId }, env.JWT_REFRESH_SECRET, { expiresIn: REFRESH_TOKEN_TTL_MS / 1000 });
}

// The user as the API exposes it (never the password hash).
async function getPublicUser(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { student: { select: { id: true } }, teacher: { select: { id: true } } },
  });
  if (!user) return null;

  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    studentId: user.student?.id ?? null,
    teacherId: user.teacher?.id ?? null,
  };
}

export async function login(input: LoginInput) {
  const user = await prisma.user.findUnique({ where: { email: input.email } });

  // Same message for "no such user" and "wrong password" so we don't reveal which emails exist.
  const passwordOk = user ? await bcrypt.compare(input.password, user.passwordHash) : false;
  if (!user || !passwordOk) {
    throw ApiError.unauthorized('Invalid email or password');
  }

  return {
    user: await getPublicUser(user.id),
    accessToken: signAccessToken(user.id, user.role),
    refreshToken: signRefreshToken(user.id),
  };
}

export async function refresh(refreshToken: string | undefined) {
  if (!refreshToken) {
    throw ApiError.unauthorized('Missing refresh token');
  }

  let userId: string;
  try {
    const payload = jwt.verify(refreshToken, env.JWT_REFRESH_SECRET) as { sub: string };
    userId = payload.sub;
  } catch {
    throw ApiError.unauthorized('Invalid or expired refresh token');
  }

  // The user may have been deleted since the token was issued.
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    throw ApiError.unauthorized('User no longer exists');
  }

  return { accessToken: signAccessToken(user.id, user.role) };
}

export async function getMe(userId: string) {
  const user = await getPublicUser(userId);
  if (!user) {
    throw ApiError.unauthorized('User no longer exists');
  }
  return user;
}
