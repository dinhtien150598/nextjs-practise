import { describe, expect, it } from 'vitest';
import { formatVnd } from './shop.types';

describe('formatVnd', () => {
  it('định dạng vi-VN với hậu tố ₫', () => {
    expect(formatVnd(1_290_000)).toBe('1.290.000₫');
    expect(formatVnd(0)).toBe('0₫');
  });
});
