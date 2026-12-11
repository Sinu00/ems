// Validates req.body / req.query / req.params with Zod before the controller runs.
// Comparable to model binding + FluentValidation: bad input never reaches the controller.
import type { Request, Response, NextFunction } from 'express';
import type { ZodType } from 'zod';
import { ApiError } from '../utils/ApiError';

interface RequestSchemas {
  body?: ZodType;
  query?: ZodType;
  params?: ZodType;
}

export function validate(schemas: RequestSchemas) {
  return (req: Request, _res: Response, next: NextFunction) => {
    const details: Record<string, string> = {};

    for (const part of ['params', 'query', 'body'] as const) {
      const schema = schemas[part];
      if (!schema) continue;

      const result = schema.safeParse(req[part] ?? {});
      if (!result.success) {
        for (const issue of result.error.issues) {
          const field = issue.path.length > 0 ? issue.path.join('.') : part;
          details[field] ??= issue.message;
        }
        continue;
      }

      // Replace the raw input with the parsed, typed values (defaults applied, numbers coerced).
      if (part === 'body') {
        req.body = result.data;
      } else {
        // In Express 5, req.query and req.params are getters, so we shadow them with plain values.
        Object.defineProperty(req, part, { value: result.data, writable: true, configurable: true });
      }
    }

    if (Object.keys(details).length > 0) {
      throw new ApiError(400, 'VALIDATION_ERROR', 'Invalid request', details);
    }

    next();
  };
}
