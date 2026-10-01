import { afterEach, describe, expect, it, vi } from 'vitest';
import { apiFetch, ApiClientError } from './api-client';

/** api-client: unwrap envelope + phân loại lỗi — fetch được stub toàn cục. */
afterEach(() => {
  vi.unstubAllGlobals();
});

function stubFetch(status: number, body: unknown) {
  const fetchMock = vi.fn().mockResolvedValue(
    new Response(JSON.stringify(body), {
      status,
      headers: { 'Content-Type': 'application/json' },
    }),
  );
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

describe('apiFetch', () => {
  it('200 + envelope ok → trả data đã unwrap', async () => {
    stubFetch(200, { ok: true, data: { id: 'p1' } });

    await expect(apiFetch('/api/v1/x')).resolves.toEqual({ id: 'p1' });
  });

  it('404 + envelope lỗi → ApiClientError mang code + status', async () => {
    stubFetch(404, {
      ok: false,
      error: { code: 'NOT_FOUND', message: 'Không thấy' },
    });

    const error = await apiFetch('/api/v1/x').catch((e) => e);
    expect(error).toBeInstanceOf(ApiClientError);
    expect((error as ApiClientError).code).toBe('NOT_FOUND');
    expect((error as ApiClientError).status).toBe(404);
    expect((error as ApiClientError).isUnauthorized).toBe(false);
  });

  it('401 → isUnauthorized (dùng cho rollback optimistic)', async () => {
    stubFetch(401, {
      ok: false,
      error: { code: 'UNAUTHORIZED', message: 'Cần đăng nhập' },
    });

    const error = (await apiFetch('/api/v1/x').catch(
      (e) => e,
    )) as ApiClientError;
    expect(error.isUnauthorized).toBe(true);
  });

  it('body không phải JSON (crash HTML) → ApiClientError generic', async () => {
    vi.stubGlobal(
      'fetch',
      vi
        .fn()
        .mockResolvedValue(new Response('<html>boom</html>', { status: 500 })),
    );

    const error = (await apiFetch('/api/v1/x').catch(
      (e) => e,
    )) as ApiClientError;
    expect(error).toBeInstanceOf(ApiClientError);
    expect(error.status).toBe(500);
  });

  it('mạng gãy (fetch throw) → ApiClientError status 0', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('offline')));

    const error = (await apiFetch('/api/v1/x').catch(
      (e) => e,
    )) as ApiClientError;
    expect(error.status).toBe(0);
    expect(error.isUnauthorized).toBe(false);
  });
});
