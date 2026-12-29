import { expect, type Page, test } from '@playwright/test';

/** The path and query and hash of the page now, as one string. */
function addressOf(page: Page): string {
  const url = new URL(page.url());
  return `${url.pathname}${url.search}${url.hash}`;
}

/** Collects the content security policy violations the browser reports as console errors. */
async function collectViolations(page: Page): Promise<string[]> {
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

test.describe('Spanish browser', () => {
  test.use({ locale: 'es-EC' });

  test('the English home page opens the Spanish one, keeping the query and the hash', async ({
    page,
  }) => {
    await page.goto('/?ref=card#brands');
    await expect.poll(() => addressOf(page)).toBe('/es?ref=card#brands');
    await expect(page.locator('html')).toHaveAttribute('lang', 'es');
  });

  test('a Spanish browser stays on another page, and the logo there leads to the English home page', async ({
    page,
  }) => {
    await page.goto('/zirqi', { waitUntil: 'networkidle' });
    expect(addressOf(page)).toBe('/zirqi');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');

    await page.locator('.alz-bar__logo').click();
    await expect.poll(() => addressOf(page)).toBe('/');
    await page.waitForLoadState('networkidle');
    expect(addressOf(page)).toBe('/');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  });

  test('a choice of EN on the Spanish page holds on the English home page, also on a later visit', async ({
    page,
  }) => {
    await page.goto('/es', { waitUntil: 'networkidle' });
    await expect(page.locator('html')).toHaveAttribute('lang', 'es');

    await page.locator('.alz-bar__lang a[hreflang="en"]').click();
    await expect.poll(() => addressOf(page)).toBe('/');
    await page.waitForLoadState('networkidle');
    expect(addressOf(page)).toBe('/');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');

    await page.goto('/', { waitUntil: 'networkidle' });
    expect(addressOf(page)).toBe('/');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  });

  test('no content security policy violation is reported on the English home page', async ({
    page,
  }) => {
    const violations = await collectViolations(page);
    await page.goto('/', { waitUntil: 'networkidle' });
    expect(violations).toEqual([]);
  });
});

test.describe('English browser', () => {
  test.use({ locale: 'en-US' });

  test('the English home page stays English', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' });
    expect(addressOf(page)).toBe('/');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  });

  test('no content security policy violation is reported on the English home page', async ({
    page,
  }) => {
    const violations = await collectViolations(page);
    await page.goto('/', { waitUntil: 'networkidle' });
    expect(violations).toEqual([]);
  });
});
