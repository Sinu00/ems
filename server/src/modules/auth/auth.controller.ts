// HTTP in, HTTP out. Business logic lives in auth.service.ts.
import type { Request, Response, CookieOptions } from 'express';
import * as authService from './auth.service';
import { isProduction } from '../../config/env';

export const REFRESH_COOKIE = 'refreshToken';

const refreshCookieOptions: CookieOptions = {
  httpOnly: true, // not readable from JavaScript
  secure: isProduction, // HTTPS only in production
  sameSite: 'lax',
  path: '/api/auth', // only sent to the auth endpoints
};

export async function login(req: Request, res: Response) {
  const { user, accessToken, refreshToken } = await authService.login(req.body);

  res.cookie(REFRESH_COOKIE, refreshToken, { ...refreshCookieOptions, maxAge: authService.REFRESH_TOKEN_TTL_MS });
  res.json({ data: { accessToken, user } });
}

export async function refresh(req: Request, res: Response) {
  const result = await authService.refresh(req.cookies?.[REFRESH_COOKIE]);
  res.json({ data: result });
}

export async function logout(_req: Request, res: Response) {
  res.clearCookie(REFRESH_COOKIE, refreshCookieOptions);
  res.status(204).send();
}

export async function me(req: Request, res: Response) {
  const user = await authService.getMe(req.user!.id);
  res.json({ data: user });
}
