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

  test('the guide and its three cards are visible on a phone', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/zirqi/');
    await expect(
      page.getByRole('heading', {
        name: 'Is this the right store for you?',
        exact: true,
      }),
    ).toBeVisible();
    for (const name of [
      'Your catalog',
      'Your orders',
      'When something else is better',
    ]) {
      await expect(
        page.getByRole('heading', { name, exact: true }),
      ).toBeVisible();
    }
  });
});
