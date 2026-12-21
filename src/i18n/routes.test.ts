import { describe, expect, it } from 'vitest';
import {
  detectLocale,
  localePrefix,
  resolveRoute,
  stripLocale,
} from './routes';

// English is the default locale and has no URL prefix (the only locale for now).
describe('localePrefix', () => {
  it('gives the default locale no prefix', () => {
    expect(localePrefix('en')).toBe('');
  });
});

describe('resolveRoute', () => {
  it('keeps a path that starts with a slash', () => {
    expect(resolveRoute('en', '/services')).toBe('/services');
  });

  it('adds the leading slash when it is missing', () => {
    expect(resolveRoute('en', 'blog/welcome')).toBe('/blog/welcome');
  });
});

describe('stripLocale', () => {
  it('returns the root for the bare root', () => {
    expect(stripLocale('/')).toBe('/');
  });

  it('leaves an unprefixed path as it is', () => {
    expect(stripLocale('/services/example-line')).toBe(
      '/services/example-line',
    );
  });

  it('returns a path that does not start with a slash unchanged', () => {
    expect(stripLocale('services')).toBe('services');
  });
});

describe('detectLocale', () => {
  it('detects the default locale for unprefixed paths', () => {
    expect(detectLocale('/blog')).toBe('en');
    expect(detectLocale('')).toBe('en');
  });
});
