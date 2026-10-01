import { describe, expect, it } from 'vitest';
import { cn, formatDate, slugify } from './utils';

describe('cn', () => {
  it('merges conditional class names', () => {
    const isActive = false as boolean;
    expect(cn('a', isActive && 'b', 'c')).toBe('a c');
  });

  it('dedupes conflicting tailwind classes (last wins)', () => {
    expect(cn('px-2', 'px-4')).toBe('px-4');
  });
});

describe('slugify', () => {
  it('slugifies plain ascii titles', () => {
    expect(slugify('Hello Next.js World!')).toBe('hello-nextjs-world');
  });

  it('strips vietnamese diacritics', () => {
    expect(slugify('Học Next.js có được không')).toBe(
      'hoc-nextjs-co-duoc-khong',
    );
  });

  it('collapses whitespace and dashes', () => {
    expect(slugify('  multiple   --- dashes  ')).toBe('multiple-dashes');
  });
});

describe('formatDate', () => {
  it('formats dates as dd/MM/yyyy', () => {
    expect(formatDate(new Date('2026-10-01T00:00:00Z'))).toBe('01/10/2026');
  });

  it('accepts ISO strings', () => {
    expect(formatDate('2026-01-15T00:00:00Z')).toBe('15/01/2026');
  });
});
