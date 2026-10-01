/**
 * Stub for the `server-only` package, aliased in vitest.config.ts.
 * Tests run outside Next.js where the real package throws on import —
 * the stub lets server modules load. Next.js builds are NOT affected:
 * they resolve the real package and keep the client-import guard.
 */
export {};
