// Adds `req.user` to Express's Request type. `authenticate` fills it in.
// Comparable to HttpContext.User in ASP.NET Core.
import type { Role } from '@prisma/client';

declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        role: Role;
      };
    }
  }
}

export {};
