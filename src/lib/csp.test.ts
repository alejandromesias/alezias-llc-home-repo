import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { inlineScript } from './csp';

describe('inlineScript', () => {
  it('returns the code unchanged with its sha256 CSP hash', () => {
    const code = 'console.log("hi")';
    const expected = createHash('sha256').update(code).digest('base64');
    expect(inlineScript(code)).toEqual({ code, hash: `sha256-${expected}` });
  });

  it('gives a different hash when a single byte changes', () => {
    expect(inlineScript('a').hash).not.toBe(inlineScript('b').hash);
  });
});
