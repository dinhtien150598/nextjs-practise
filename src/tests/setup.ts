// Load .env before any test module imports run — integration tests build a
// real Drizzle client at import time and need DATABASE_URL.
// cwd = project root under vitest, so a plain relative path is the reliable option.
try {
  process.loadEnvFile('.env');
} catch {
  // No .env (CI provides real env vars) — nothing to do.
}

import '@testing-library/jest-dom/vitest';

// RTL auto-cleanup: vitest globals mode does not do it automatically.
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

afterEach(() => {
  cleanup();
});
