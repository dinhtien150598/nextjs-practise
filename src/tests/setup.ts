import '@testing-library/jest-dom/vitest';

// RTL auto-cleanup: vitest globals mode does not do it automatically.
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

afterEach(() => {
  cleanup();
});
