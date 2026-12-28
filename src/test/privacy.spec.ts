import { expect, test } from '@playwright/test';

test.describe('privacy policy', () => {
  test('opens from the footer and keeps its language', async ({ page }) => {
    await page.goto('/es/');
    await page.getByRole('link', { name: 'Privacidad' }).click();
    await expect(page).toHaveURL(/\/es\/privacy\/?$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'Política de privacidad',
    );
    await page.getByRole('link', { name: 'English' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'Privacy Policy',
    );
  });

  // The policy says so. If this fails, change the policy before the code.
  test('the site stores nothing in the browser', async ({ page, context }) => {
    for (const path of ['/', '/whiskerfolk/', '/anangkecms/', '/zirqi/']) {
      await page.goto(path);
      const stored = await page.evaluate(
        () => localStorage.length + sessionStorage.length,
      );
      expect(stored, path).toBe(0);
    }
    expect(await context.cookies()).toEqual([]);
  });
});
