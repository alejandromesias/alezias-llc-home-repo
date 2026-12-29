import { createHash } from 'node:crypto';
import { expect, type Page, test } from '@playwright/test';

/** The path and query and hash of the page now, as one string. */
function addressOf(page: Page): string {
  const url = new URL(page.url());
  return `${url.pathname}${url.search}${url.hash}`;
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
});

test.describe('English browser', () => {
  test.use({ locale: 'en-US' });

  test('the English home page stays English', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' });
    expect(addressOf(page)).toBe('/');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  });
});

// The policy is written into the head after the script, so a browser would run it even with a wrong hash.
test('the hash of the redirect is in the content security policy', async ({
  request,
}) => {
  const html = await (await request.get('/')).text();
  const script =
    /<script>(\(function redirectToSpanish[\s\S]*?)<\/script>/.exec(html)?.[1];
  expect(script).toBeDefined();
  const hash = createHash('sha256')
    .update(script ?? '')
    .digest('base64');
  const policy = /http-equiv="content-security-policy" content="([^"]*)"/.exec(
    html,
  )?.[1];
  expect(policy).toContain(`'sha256-${hash}'`);
});
