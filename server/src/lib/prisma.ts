// One shared Prisma client for the whole app (similar to a DbContext registered in DI).
// Prisma keeps a connection pool inside the client, so creating one per request would be wasteful.
import { PrismaClient } from '@prisma/client';

export const prisma = new PrismaClient();
