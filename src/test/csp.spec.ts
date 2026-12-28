import { expect, type Page, test } from '@playwright/test';

/**
 * Every page must render without Content-Security-Policy violations.
 * (Astro emits the CSP as a <meta> tag, so `astro preview` enforces it.)
 */
const PAGES = [
  '/',
  '/es/',
  '/whiskerfolk/',
  '/es/whiskerfolk/',
  '/anangkecms/',
  '/es/anangkecms/',
  '/zirqi/',
  '/es/zirqi/',
  '/blog/',
  '/es/blog/',
  '/blog/store-that-ends-in-a-message/',
  '/es/blog/store-that-ends-in-a-message/',
  '/privacy/',
  '/es/privacy/',
  '/404.html',
  '/es/404.html',
];

async function collectViolations(page: Page) {
  const violations: string[] = [];
  page.on('console', (message) => {
    if (
      message.type() === 'error' &&
      /Content Security Policy/i.test(message.text())
    ) {
      violations.push(message.text());
    }
  });
  await page.addInitScript(() => {
    document.addEventListener('securitypolicyviolation', (event) => {
      console.error(
        `Content Security Policy violation: ${event.violatedDirective} blocked ${event.blockedURI || 'inline'}`,
      );
    });
  });
  return violations;
}

test.describe('content security policy', () => {
  for (const path of PAGES) {
    test(`no CSP violations on ${path}`, async ({ page }) => {
      const violations = await collectViolations(page);
      await page.goto(path, { waitUntil: 'networkidle' });
      await expect(
        page.locator('meta[http-equiv="content-security-policy"]'),
      ).toHaveCount(1);
      expect(violations).toEqual([]);
    });
  }
});
