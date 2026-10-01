/**
 * Runs once when the server boots (nodejs runtime).
 * Importing the env module here = fail fast with a readable zod error
 * instead of a mysterious crash on the first request that touches it.
 */
export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    await import('@/lib/env/server');
  }
}
