import { defineConfig } from 'drizzle-kit';

// drizzle-kit does not load .env itself in every invocation path — do it
// explicitly so `generate` (no DB needed) and `migrate` (needs DB) both work.
try {
  process.loadEnvFile(new URL('./.env', import.meta.url).pathname);
} catch {
  // No .env file — rely on real environment variables (CI, production).
}

export default defineConfig({
  schema: './src/server/db/schema/index.ts',
  out: './drizzle',
  dialect: 'postgresql',
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
  verbose: true,
  strict: true,
});
