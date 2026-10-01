import { describe, expect, it, vi } from 'vitest';

/** Health handler test — DB mocked so the suite runs without Postgres. */
const executeMock = vi.fn();
vi.mock('@/server/db/client', () => ({
  db: { execute: (...args: unknown[]) => executeMock(...args) },
}));

import { GET } from './route';

describe('GET /api/v1/health', () => {
  it('200 ok — database up', async () => {
    executeMock.mockResolvedValue(undefined);

    const response = await GET();
    const body = (await response.json()) as {
      data: { status: string; database: string };
    };

    expect(response.status).toBe(200);
    expect(body.data).toMatchObject({ status: 'ok', database: 'up' });
  });

  it('503 degraded — database down nhưng app còn sống', async () => {
    executeMock.mockRejectedValue(new Error('connection refused'));

    const response = await GET();
    const body = (await response.json()) as {
      data: { status: string; database: string };
    };

    expect(response.status).toBe(503);
    expect(body.data).toMatchObject({ status: 'degraded', database: 'down' });
  });
});
