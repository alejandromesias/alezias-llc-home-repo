import { describe, expect, it } from 'vitest';
import { t } from '../i18n/ui';
import { i18nConfig } from './i18n.config';
import { houseNav } from './nav.config';

describe('navigation config', () => {
  it('gives every link a label that exists in every language', () => {
    for (const item of houseNav) {
      for (const locale of i18nConfig.locales) {
        expect(t(locale, item.labelKey), item.labelKey).not.toBe(item.labelKey);
      }
    }
  });

  it('uses site-relative paths for internal links and https for external ones', () => {
    for (const item of houseNav) {
      expect(item.href).toMatch(/^(\/|https:\/\/)/);
    }
  });
});
