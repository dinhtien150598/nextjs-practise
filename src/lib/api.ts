import { z } from 'zod';
import { ApiError } from './errors';

/**
 * Input-parsing helpers for route handlers — zod in, ApiError out. The
 * house contract: handlers NEVER touch raw query/body shapes; every input
 * goes through one of these (422 VALIDATION_ERROR envelope on failure).
 *
 * Call-site convention for query strings (two steps, deliberate):
 *
 *   const raw = readSearchParams(request);        // OUTSIDE try — the
 *   ...                                           // request.url access can
 *   try {                                         // bail out of static
 *     parseSearchParams(raw, schema);             // prerendering, and that
 *   } catch (e) { return apiFailure(e); }         // signal must propagate.
 *
 * The schema parse itself is a NORMAL failure (422 envelope) and belongs
 * inside the try. Mixing the two steps swallows either one or the other.
 */
export function readSearchParams(request: Request): Record<string, string> {
  return Object.fromEntries(new URL(request.url).searchParams);
}

export function parseSearchParams<S extends z.ZodType>(
  raw: Record<string, unknown>,
  schema: S,
): z.output<S> {
  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    throw ApiError.validation(
      z.flattenError(parsed.error),
      'Tham số truy vấn không hợp lệ.',
    );
  }
  return parsed.data;
}

export async function parseJsonBody<S extends z.ZodType>(
  request: Request,
  schema: S,
): Promise<z.output<S>> {
  let json: unknown;
  try {
    json = await request.json();
  } catch {
    throw new ApiError('BAD_REQUEST', 'Body phải là JSON hợp lệ.');
  }
  const parsed = schema.safeParse(json);
  if (!parsed.success) {
    throw ApiError.validation(z.flattenError(parsed.error));
  }
  return parsed.data;
}
