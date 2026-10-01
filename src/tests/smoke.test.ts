import { describe, expect, it } from 'vitest';

// Tooling smoke test: proves vitest + jsdom + tsconfig paths resolve.
// Real test layers (unit / service / route handler / component) arrive in P10.
describe('tooling smoke', () => {
  it('runs assertions in the jsdom environment', () => {
    const el = document.createElement('div');
    el.textContent = 'nextjs-practise';
    expect(el.textContent).toBe('nextjs-practise');
  });

  it('resolves the @ path alias', async () => {
    const mod = await import('@/tests/alias-probe');
    expect(mod.ALIAS_OK).toBe(true);
  });
});
