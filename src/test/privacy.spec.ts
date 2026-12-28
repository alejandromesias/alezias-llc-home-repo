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

  test('the last entry of the contents can be reached in a short window', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 600 });
    await page.goto('/es/privacy/');
    await page.evaluate(() => window.scrollTo(0, 900));
    const last = page.locator('.policy__contents a').last();
    await last.focus();
    await expect(last).toBeInViewport({ ratio: 1 });
  });

  // The policy rules out tracking. These pages store nothing at all: if one starts to, read the policy again.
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
