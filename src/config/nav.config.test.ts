import { describe, expect, it } from 'vitest';
import { t } from '../i18n/ui';
import { footerNav, mainNav } from './nav.config';

const allItems = [
  ...mainNav,
  ...footerNav.product,
  ...footerNav.legal,
  ...footerNav.social,
];

describe('navigation config', () => {
  it('gives every link a label that exists in the English strings', () => {
    for (const item of allItems) {
      expect(t('en', item.labelKey), item.labelKey).not.toBe(item.labelKey);
    }
  });

  it('uses site-relative paths for internal links and https for external ones', () => {
    for (const item of allItems) {
      expect(item.href).toMatch(/^(\/|https:\/\/)/);
    }
  });

  it('starts the main navigation at the home page', () => {
    expect(mainNav[0]?.href).toBe('/');
  });
});
