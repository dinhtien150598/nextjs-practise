import { describe, expect, it, vi } from 'vitest';
import { ApiError, apiFailure, apiOk, ERROR_STATUS } from './errors';

describe('ApiError', () => {
  it('helpers dựng đúng code + message', () => {
    expect(ApiError.notFound('Bài viết').code).toBe('NOT_FOUND');
    expect(ApiError.unauthorized().code).toBe('UNAUTHORIZED');
    expect(ApiError.validation({ a: ['b'] }).details).toEqual({ a: ['b'] });
  });

  it('ERROR_STATUS map code → HTTP status chuẩn REST', () => {
    expect(ERROR_STATUS.VALIDATION_ERROR).toBe(422);
    expect(ERROR_STATUS.UNAUTHORIZED).toBe(401);
    expect(ERROR_STATUS.NOT_FOUND).toBe(404);
    expect(ERROR_STATUS.CONFLICT).toBe(409);
  });
});

describe('apiOk / apiFailure — envelope contract', () => {
  it('apiOk bọc data', async () => {
    const res = apiOk({ hello: 1 });
    expect(res.status).toBe(200);
    await expect(res.json()).resolves.toEqual({ ok: true, data: { hello: 1 } });
  });

  it('ApiError → đúng status + error body (có details)', async () => {
    const res = apiFailure(ApiError.validation({ body: ['ngắn'] }));
    expect(res.status).toBe(422);
    await expect(res.json()).resolves.toEqual({
      ok: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Dữ liệu chưa hợp lệ.',
        details: { body: ['ngắn'] },
      },
    });
  });

  it('lỗi lạ → 500, không lộ stack/message nội bộ', async () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const res = apiFailure(
      new Error('SECRET connection string postgres://...'),
    );
    expect(res.status).toBe(500);
    const body = (await res.json()) as { error: { message: string } };
    expect(body.error.message).not.toContain('SECRET');
    expect(spy).toHaveBeenCalled(); // full detail nằm ở log server
    spy.mockRestore();
  });
});
