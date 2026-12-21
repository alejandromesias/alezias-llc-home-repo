import { expect, test } from '@playwright/test';

// The contact page is static: a mailto call-to-action plus a click-to-load map (when coordinates are set).
test.describe('contact page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/contact', { waitUntil: 'domcontentloaded' });
  });

  test('shows a mailto call-to-action', async ({ page }) => {
    const cta = page.locator('a[href^="mailto:"]').first();
    await expect(cta).toBeVisible();
    expect(await cta.getAttribute('href')).toMatch(/^mailto:.+@.+/);
  });

  // The map shows only once real coordinates are set in src/content/settings.yml. Until then the page shows a
  // placeholder and loads no map; the facade test below reports itself skipped.
  test('shows the map placeholder and no map when no coordinates are set', async ({
    page,
  }) => {
    test.skip(
      (await page.locator('[data-map-embed]').count()) > 0,
      'coordinates are set: the facade test covers the map',
    );
    await expect(page.locator('.contact__placeholder')).toBeVisible();
    await expect(page.locator('iframe.contact__map-frame')).toHaveCount(0);
  });

  test('map loads only after the facade is clicked', async ({ page }) => {
    const facade = page.locator('[data-map-embed]');
    test.skip(
      (await facade.count()) === 0,
      'no contact map: set mapLatitude and mapLongitude in settings.yml',
    );
    await expect(facade).toBeVisible();
    await expect(page.locator('iframe.contact__map-frame')).toHaveCount(0);

    await facade.click();
    const iframe = page.locator('iframe.contact__map-frame');
    await expect(iframe).toHaveCount(1);
    expect(await iframe.getAttribute('src')).toContain('output=embed');
  });
});
