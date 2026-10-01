import path from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
      // Tests run outside Next.js where the real package throws on import.
      // Next builds resolve the real one — the client-import guard stays.
      'server-only': path.resolve(
        import.meta.dirname,
        './src/tests/stubs/server-only.ts',
      ),
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/tests/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
    coverage: {
      provider: 'v8',
      include: ['src/features/**', 'src/lib/**'],
      exclude: [
        'src/tests/**',
        '**/*.int.test.ts',
        '**/*.test.*',
        // Thin browser-only Better Auth config — jsdom test được là mock toàn bộ.
        'src/lib/auth-client.ts',
      ],
      thresholds: {
        // NGƯỠNG 70% — CI thất bại nếu rơi xuống dưới. Business logic nằm ở
        // features + lib; app/ (routes) được test qua route-handler tests
        // nhưng exclude khỏi phép đo vì JSX/thin wrappers làm méo số.
        branches: 70,
        functions: 70,
        lines: 70,
        statements: 70,
      },
    },
  },
});
