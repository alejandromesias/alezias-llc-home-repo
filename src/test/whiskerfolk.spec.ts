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

  test('nothing stays hidden when movement is off', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/whiskerfolk/');
    expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
  });

  test('the collections arrive one by one when they are reached', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/whiskerfolk/');
    const first = page.locator('.alz-grid.collections > *').first();
    await expect(first).toHaveAttribute('data-reveal-state', 'waiting');
    await expect(first).toHaveCSS('opacity', '0.1');
    await first.evaluate((block) => {
      window.scrollBy(0, block.getBoundingClientRect().top - 200);
    });
    await expect(first).toHaveAttribute('data-reveal-state', 'done');
    await expect(first).toHaveCSS('opacity', '1');
  });

  test('every movement is over at the end of the page', async ({ page }) => {
    await page.goto('/whiskerfolk/');
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await expect
      .poll(() =>
        page.evaluate(
          () =>
            document
              .getAnimations()
              .filter(
                (animation) =>
                  animation.effect?.getComputedTiming().progress !== 1,
              ).length,
        ),
      )
      .toBe(0);
  });
});
