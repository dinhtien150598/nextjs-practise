import { z } from 'zod';
import { ApiError } from './errors';

/**
 * Input-parsing helpers for route handlers — zod in, ApiError out. The
 * house contract: handlers NEVER touch raw query/body shapes; every input
 * goes through one of these (422 VALIDATION_ERROR envelope on failure).
 *
 * Call sites must invoke these OUTSIDE try/catch blocks that wrap business
 * logic — request.url access bails the route out of static prerendering,
 * and that internal signal must propagate (see /demos P7 commit notes).
 */
export function parseSearchParams<S extends z.ZodType>(
  request: Request,
  schema: S,
): z.output<S> {
  const raw = Object.fromEntries(new URL(request.url).searchParams);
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
