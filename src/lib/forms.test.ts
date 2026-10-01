import { z } from 'zod';
import { describe, expect, it } from 'vitest';
import { fieldErrorsFromZod, formString, initialFormState } from './forms';

const schema = z.object({
  title: z.string().min(8),
  slug: z.string().min(3),
});

describe('forms helpers', () => {
  it('initialFormState là idle', () => {
    expect(initialFormState).toEqual({ status: 'idle' });
  });

  it('fieldErrorsFromZod gom issues theo field', () => {
    const parsed = schema.safeParse({ title: 'ngắn', slug: 'x' });
    expect(parsed.success).toBe(false);
    const errors = fieldErrorsFromZod((parsed as { error: z.ZodError }).error);
    expect(Object.keys(errors).sort()).toEqual(['slug', 'title']);
    expect(errors.title[0]).toContain('8');
  });

  it('formString: string lấy nguyên văn, File thành rỗng', () => {
    const fd = new FormData();
    fd.set('name', 'Bình');
    fd.set('file', new File(['x'], 'a.txt'));

    expect(formString(fd, 'name')).toBe('Bình');
    expect(formString(fd, 'file')).toBe('');
    expect(formString(fd, 'missing')).toBe('');
  });
});
