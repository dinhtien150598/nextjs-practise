import { toNextJsHandler } from 'better-auth/next-js';
import { auth } from '@/server/auth/auth';

/**
 * Better Auth catch-all handler mounted at /api/v1/auth.
 * `basePath: '/api/v1/auth'` in src/server/auth/auth.ts must match this path,
 * and src/lib/auth-client.ts points its baseURL here.
 */
export const { POST, GET } = toNextJsHandler(auth);
