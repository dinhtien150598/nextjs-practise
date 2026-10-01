import { z } from 'zod';

/**
 * Shared server-action form state contract.
 *
 * Every server action that backs a <form> returns FormActionState so
 * useActionState consumers get one predictable shape — mirroring the
 * response envelope used by route handlers (lib/errors.ts, P8).
 */
export type FormActionState = {
  status: 'idle' | 'success' | 'error';
  message?: string;
  fieldErrors?: Record<string, string[]>;
};

export const initialFormState: FormActionState = { status: 'idle' };

/** Flatten a zod error into the fieldErrors map consumed by RHF/form UIs. */
/**
 * Read a form field as a string, tolerating File entries (FormData.get
 * returns FormDataEntryValue = string | File). Type-guard instead of
 * String() coercion — a File should become '', not '[object File]'.
 */
export function formString(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === 'string' ? value : '';
}

export function fieldErrorsFromZod(
  error: z.ZodError,
): Record<string, string[]> {
  const flat = z.flattenError(error);
  return (flat.fieldErrors ?? {}) as Record<string, string[]>;
}
