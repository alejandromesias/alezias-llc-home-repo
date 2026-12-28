import { expect, test } from '@playwright/test';

test.describe('Zirqi page', () => {
  test('opens from the home page and keeps its language', async ({ page }) => {
    await page.goto('/es/');
    await page.getByRole('link', { name: 'Zirqi, en detalle' }).click();
    await expect(page).toHaveURL(/\/es\/zirqi\/?$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'Su tienda, abierta toda la noche, con pedidos por WhatsApp',
    );
    await page.getByRole('link', { name: 'English' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'Your store, open all night, with orders on WhatsApp',
    );
  });

  test('links to the demo store and says that its brand is made up', async ({
    page,
  }) => {
    await page.goto('/zirqi/');
    await expect(
      page.getByRole('link', { name: 'Open the demo store' }),
    ).toHaveAttribute('href', 'https://madrugal.zirqi.com/');
    await expect(
      page.getByText('Madrugal is a coffee brand we made up'),
    ).toBeVisible();
  });

  test('the comparison names every column on a phone', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/zirqi/');
    const label = await page
      .locator('.compare tbody td.is-ours')
      .first()
      .evaluate((cell) => getComputedStyle(cell, '::before').content);
    expect(label).toBe('"Your store with Zirqi"');
  });
});
