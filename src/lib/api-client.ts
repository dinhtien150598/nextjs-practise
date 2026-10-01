'use client';

import type { ApiErrorBody, ApiEnvelope } from './errors';

/**
 * Typed fetch for /api/v1/* — knows the envelope contract (lib/errors.ts):
 * - network/HTTP failure → ApiClientError (TanStack Query treats it as error)
 * - envelope failure → ApiClientError carrying code/message/details
 * - success → unwrapped `data` (callers never see the envelope)
 *
 * Routes handlers MUST return the envelope for every status — including 4xx
 * — or this parser degrades to a generic message.
 */
export class ApiClientError extends Error {
  readonly code: ApiErrorBody['code'];
  readonly status: number;
  readonly details?: unknown;

  constructor(status: number, body: Partial<ApiErrorBody> & { code?: string }) {
    super(body.message ?? `Yêu cầu thất bại (HTTP ${status}).`);
    this.name = 'ApiClientError';
    this.status = status;
    this.code = (body.code as ApiErrorBody['code']) ?? 'INTERNAL_ERROR';
    this.details = body.details;
  }

  get isUnauthorized() {
    return this.status === 401 || this.code === 'UNAUTHORIZED';
  }
}

export async function apiFetch<T>(
  path: string,
  init?: RequestInit,
): Promise<T> {
  let response: Response;
  try {
    const headers = new Headers(init?.headers);
    if (init?.body && !headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json');
    }
    response = await fetch(path, { ...init, headers });
  } catch {
    throw new ApiClientError(0, {
      code: 'INTERNAL_ERROR',
      message: 'Không kết nối được server.',
    });
  }

  const body = (await response
    .json()
    .catch(() => null)) as ApiEnvelope<T> | null;

  if (!response.ok || !body || body.ok === false) {
    throw new ApiClientError(
      response.status,
      body && body.ok === false ? body.error : {},
    );
  }

  return body.data;
}
