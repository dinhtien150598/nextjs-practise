/**
 * API envelope — the contract between route handlers (P8) and every client
 * (api-client, TanStack Query). Mirrors the NestJS convention:
 * TransformInterceptor wraps successes, the exceptions filter wraps errors.
 *
 *   { ok: true,  data: T }
 *   { ok: false, error: { code, message, details? } }
 *
 * Isomorphic by design — no server-only import, so the same types validate
 * responses on the client and build responses on the server.
 */

export type ApiErrorCode =
  | 'BAD_REQUEST'
  | 'VALIDATION_ERROR'
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'CONFLICT'
  | 'INTERNAL_ERROR';

export type ApiErrorBody = {
  code: ApiErrorCode;
  message: string;
  /** zod issues, uniqueness details, ... — anything the client can act on. */
  details?: unknown;
};

export type ApiSuccessBody<T> = { ok: true; data: T };
export type ApiFailureBody = { ok: false; error: ApiErrorBody };
export type ApiEnvelope<T> = ApiSuccessBody<T> | ApiFailureBody;

/** status → code table (single source for both directions). */
export const ERROR_STATUS: Record<ApiErrorCode, number> = {
  BAD_REQUEST: 400,
  VALIDATION_ERROR: 422,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  INTERNAL_ERROR: 500,
};

/**
 * Typed error for route handlers: throw anywhere in service/action code,
 * the handler catch-block converts it to the envelope with the right status.
 */
export class ApiError extends Error {
  readonly code: ApiErrorCode;
  readonly details?: unknown;

  constructor(code: ApiErrorCode, message: string, details?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.details = details;
  }

  static notFound(what: string) {
    return new ApiError('NOT_FOUND', `${what} không tồn tại hoặc đã bị xoá.`);
  }

  static unauthorized(message = 'Cần đăng nhập để thực hiện hành động này.') {
    return new ApiError('UNAUTHORIZED', message);
  }

  static validation(details: unknown, message = 'Dữ liệu chưa hợp lệ.') {
    return new ApiError('VALIDATION_ERROR', message, details);
  }
}

/**
 * Route-handler side helpers (Response is available isomorphically — no
 * server-only needed). Handlers do:
 *
 *   try { ...; return apiOk(data); } catch (e) { return apiFailure(e); }
 */
export function apiOk<T>(data: T): Response {
  return Response.json({ ok: true, data } satisfies ApiSuccessBody<T>);
}

export function apiFailure(error: unknown): Response {
  if (error instanceof ApiError) {
    return Response.json(
      {
        ok: false,
        error: {
          code: error.code,
          message: error.message,
          ...(error.details !== undefined ? { details: error.details } : {}),
        },
      } satisfies ApiFailureBody,
      { status: ERROR_STATUS[error.code] },
    );
  }
  // Unknown throw — log full detail server-side, leak nothing to the client.
  console.error('[api] unhandled error:', error);
  return Response.json(
    {
      ok: false,
      error: {
        code: 'INTERNAL_ERROR' satisfies ApiErrorCode,
        message: 'Lỗi server không xác định.',
      },
    } satisfies ApiFailureBody,
    { status: 500 },
  );
}
