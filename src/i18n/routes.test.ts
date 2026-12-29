import { describe, expect, it } from 'vitest';
import { localePrefix, localesFor, resolveRoute, stripLocale } from './routes';

// English is the default locale and has no URL prefix ; Spanish lives under /es.
describe('localePrefix', () => {
  it('gives the default locale no prefix', () => {
    expect(localePrefix('en')).toBe('');
  });

  it('prefixes the other locales with their code', () => {
    expect(localePrefix('es')).toBe('/es');
  });
});

describe('resolveRoute', () => {
  it('keeps a path that starts with a slash', () => {
    expect(resolveRoute('en', '/services')).toBe('/services');
    expect(resolveRoute('es', '/services')).toBe('/es/services');
  });

  it('adds the leading slash when it is missing', () => {
    expect(resolveRoute('en', 'blog/a-post')).toBe('/blog/a-post');
  });

  it('keeps the root of the default language at "/"', () => {
    expect(resolveRoute('en', '/')).toBe('/');
    expect(resolveRoute('en', '/#brands')).toBe('/#brands');
  });

  it('gives the root of another language without a trailing slash', () => {
    expect(resolveRoute('es', '/')).toBe('/es');
    expect(resolveRoute('es', '/#brands')).toBe('/es#brands');
  });
});

describe('stripLocale', () => {
  it('returns the root for the bare root', () => {
    expect(stripLocale('/')).toBe('/');
    expect(stripLocale('/es')).toBe('/');
    expect(stripLocale('/es/')).toBe('/');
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

describe('localesFor', () => {
  it('gives every language for a translated page', () => {
    expect(localesFor('/')).toEqual(['en', 'es']);
    expect(localesFor('/whiskerfolk')).toEqual(['en', 'es']);
  });

  it('gives the default language alone for the other pages', () => {
    expect(localesFor('/about')).toEqual(['en']);
    expect(localesFor('/es')).toEqual(['en']);
  });
});
