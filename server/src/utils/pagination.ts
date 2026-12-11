// Shared helpers for list endpoints: ?page=&limit=&search=&sortBy=&order=
import { z } from 'zod';

// Builds the query schema for one list endpoint. `sortFields` is the whitelist of
// columns the client may sort by, so arbitrary input never reaches the ORDER BY.
export function listQuerySchema<T extends string>(sortFields: readonly [T, ...T[]], defaultSort: T) {
  return z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10),
    search: z.string().trim().optional(),
    sortBy: z.enum(sortFields).default(defaultSort),
    order: z.enum(['asc', 'desc']).default('asc'),
  });
}

export interface ListQuery<T extends string = string> {
  page: number;
  limit: number;
  search?: string;
  sortBy: T;
  order: 'asc' | 'desc';
}

export function toSkipTake(query: { page: number; limit: number }) {
  return { skip: (query.page - 1) * query.limit, take: query.limit };
}

export function buildMeta(query: { page: number; limit: number }, total: number) {
  return {
    page: query.page,
    limit: query.limit,
    total,
    totalPages: Math.ceil(total / query.limit),
  };
}
