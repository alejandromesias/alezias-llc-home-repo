import { expect, test } from '@playwright/test';

test.describe('Whiskerfolk page', () => {
  test('opens from the home page and keeps its language', async ({ page }) => {
    await page.goto('/es/');
    await page.getByRole('link', { name: 'Whiskerfolk, en detalle' }).click();
    await expect(page).toHaveURL(/\/es\/whiskerfolk\/?$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'Gente de gatos, vestida como corresponde',
    );
    await page.getByRole('link', { name: 'English' }).click();
    await expect(page).toHaveURL(/\/whiskerfolk\/?$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'Cat people, dressed accordingly',
    );
  });

  test('every collection links to its page in the store', async ({ page }) => {
    await page.goto('/whiskerfolk/');
    const links = page.locator('main a[href*="/collections/"]');
    await expect(links).toHaveCount(8);
    await expect(
      page.locator('figure:has(a[href*="/collections/"]) img'),
    ).toHaveCount(8);
    for (const link of await links.all()) {
      await expect(link).toHaveAttribute(
        'href',
        /^https:\/\/store\.whiskerfolk\.com\/collections\/[a-z-]+$/,
      );
    }
  });

  test('ends with the other two brands', async ({ page }) => {
    await page.goto('/whiskerfolk/');
    const rooms = page.locator('.alz-roomlink strong');
    await expect(rooms).toHaveText(['AnangkeCMS', 'Zirqi']);
  });
});
