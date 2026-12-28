import { describe, expect, it } from 'vitest';
import {
  docsHref,
  docsLocaleOf,
  docsUi,
  groupById,
  groupIdOfPath,
  l,
  stripLocale,
  tabHref,
  tabOfPath,
} from './docs';

describe('docs helpers', () => {
  it('detects the locale from the path (default locale has no prefix)', () => {
    expect(docsLocaleOf('/docs/guides/first-guide/')).toBe('en');
    expect(docsLocaleOf('/en/docs/')).toBe('en');
    expect(docsLocaleOf('/')).toBe('en');
  });

  it('leaves default-locale paths and links untouched', () => {
    expect(stripLocale('/docs/guides/')).toBe('/docs/guides/');
    expect(docsHref('en', '/docs/guides/')).toBe('/docs/guides/');
    expect(docsHref('en', '/contact/')).toBe('/contact/');
  });

  it('finds the group and tab of a path', () => {
    expect(groupIdOfPath('/docs/guides/first-guide/')).toBe('guides');
    expect(groupIdOfPath('/docs/')).toBeUndefined();
    expect(tabOfPath('/docs/getting-started/overview/').id).toBe('guide');
    expect(tabOfPath('/docs/').id).toBe('guide');
  });

  it('falls back to the first tab for a path in no group', () => {
    expect(tabOfPath('/docs/unknown/').id).toBe('guide');
  });

  it('looks a group up by id', () => {
    expect(groupById('guides')?.title.en).toBe('Guides');
    expect(groupById('nope')).toBeUndefined();
    expect(groupById(undefined)).toBeUndefined();
  });

  it('links a tab to its landing page, or to the docs home', () => {
    expect(
      tabHref('en', {
        id: 'guide',
        label: { en: 'Guide', es: 'Guía' },
        groups: [],
      }),
    ).toBe('/docs/');
    expect(
      tabHref('en', {
        id: 'api',
        label: { en: 'API', es: 'API' },
        groups: [],
        landing: 'api',
      }),
    ).toBe('/docs/api/');
  });

  it('picks the localized string and the UI strings', () => {
    expect(l('en', { en: 'Hello', es: 'Hola' })).toBe('Hello');
    expect(l('es', { en: 'Hello', es: 'Hola' })).toBe('Hola');
    expect(docsUi('en').docs).toBe('Docs');
    expect(docsUi('es').docs).toBe('Documentación');
  });
});
