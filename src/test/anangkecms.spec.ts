import { expect, test } from '@playwright/test';

test.describe('AnangkeCMS page', () => {
  test('opens from the home page and keeps its language', async ({ page }) => {
    await page.goto('/es/');
    await page.getByRole('link', { name: 'AnangkeCMS, en detalle' }).click();
    await expect(page).toHaveURL(/\/es\/anangkecms\/?$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'Edite su sitio Astro y vea cambiar la página en vivo',
    );
    await page.getByRole('link', { name: 'English' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'Edit your Astro site and watch the page change live',
    );
  });

  test('says that it is in development and links to its code', async ({
    page,
  }) => {
    await page.goto('/anangkecms/');
    await expect(
      page.locator('.alz-hero').getByText('In development'),
    ).toBeVisible();
    await expect(
      page.getByRole('link', { name: 'See it on GitHub' }),
    ).toHaveAttribute('href', 'https://github.com/alezias/AnangkeCMS');
  });

  test('the change reaches the published state as the page scrolls', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/anangkecms/');
    const published = page.locator('.published');
    const opacity = () =>
      published.evaluate((mark) => Number(getComputedStyle(mark).opacity));
    expect(await opacity()).toBe(0);
    await page.locator('.states').evaluate((states) => {
      window.scrollBy(0, states.getBoundingClientRect().top - 200);
    });
    await expect.poll(opacity).toBe(1);
  });
});
