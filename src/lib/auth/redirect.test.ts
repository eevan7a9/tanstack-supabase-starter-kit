import { describe, expect, it } from 'vitest';
import { sanitizeRedirect } from './redirect';

describe('sanitizeRedirect', () => {
  it('keeps relative application paths', () => {
    expect(sanitizeRedirect('/account?tab=settings')).toBe(
      '/account?tab=settings',
    );
  });

  it.each([undefined, 'https://attacker.example', '//attacker.example'])(
    'falls back to home for an unsafe value: %s',
    (value) => {
      expect(sanitizeRedirect(value)).toBe('/');
    },
  );
});
