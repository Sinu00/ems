// Role check that runs after `authenticate`.
// Usage: router.get('/', authenticate, requireRole('ADMIN'), controller.list)
// Comparable to [Authorize(Roles = "Admin")].
import type { Request, Response, NextFunction } from 'express';
import type { Role } from '@prisma/client';
import { ApiError } from '../utils/ApiError';

export function requireRole(...allowedRoles: Role[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) {
      throw ApiError.unauthorized();
    }
    if (!allowedRoles.includes(req.user.role)) {
      throw ApiError.forbidden();
    }
    next();
  };
}
