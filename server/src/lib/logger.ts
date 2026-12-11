// Structured JSON logger (the ILogger of this app).
import pino from 'pino';
import { isTest } from '../config/env';

export const logger = pino({
  level: isTest ? 'silent' : process.env.LOG_LEVEL ?? 'info',
  // Never write tokens or cookies to the logs.
  redact: ['req.headers.authorization', 'req.headers.cookie', 'res.headers["set-cookie"]'],
});
