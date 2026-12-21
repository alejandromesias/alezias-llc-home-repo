import { describe, expect, it } from 'vitest';
import { getEquivalentPath } from './switcher';

describe('getEquivalentPath', () => {
  it('maps a known page to the same page in the target locale', () => {
    expect(getEquivalentPath('/services', 'en')).toBe('/services');
    expect(getEquivalentPath('/about', 'en')).toBe('/about');
  });

  it('maps the home page to the bare locale root', () => {
    expect(getEquivalentPath('/', 'en')).toBe('');
  });

  it('keeps the content path of a page not in the known list', () => {
    expect(getEquivalentPath('/blog/welcome', 'en')).toBe('/blog/welcome');
  });
});
