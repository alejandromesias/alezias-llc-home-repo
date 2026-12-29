import { expect, test } from '@playwright/test';

test.describe('404 page', () => {
  test('an address that does not exist gets the page and a way out', async ({
    page,
  }) => {
    const response = await page.goto('/no-such-page');
    expect(response?.status()).toBe(404);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'There is nothing in this room',
    );
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
      'content',
      'noindex',
    );
    await page.getByRole('link', { name: 'Go to the home page' }).click();
    await expect(page).toHaveURL(/:\d+\/$/);
  });

  test('neither page names an address or another language to search engines', async ({
    page,
  }) => {
    for (const path of ['/404', '/es/404']) {
      await page.goto(path);
      await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
      await expect(page.locator('link[rel="alternate"]')).toHaveCount(0);
      await expect(page.locator('meta[property="og:url"]')).toHaveCount(0);
      await expect(
        page.locator('meta[property="og:locale:alternate"]'),
      ).toHaveCount(0);
    }
  });

  test('the Spanish one stays in Spanish and out of search engines', async ({
    page,
  }) => {
    await page.goto('/es/404.html');
    await expect(page.locator('html')).toHaveAttribute('lang', 'es');
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
      'content',
      'noindex',
    );
    await page.getByRole('link', { name: 'Ir a la página de inicio' }).click();
    await expect(page).toHaveURL(/\/es$/);
  });

  for (const width of [320, 390, 820]) {
    test(`nothing is wider than a ${width}px screen`, async ({ page }) => {
      await page.setViewportSize({ width, height: 844 });
      await page.goto('/es/404.html');
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBe(width);
    });
  }
});
