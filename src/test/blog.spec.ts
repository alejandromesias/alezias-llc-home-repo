import { expect, test } from '@playwright/test';

const POST = '/blog/store-that-ends-in-a-message/';

test.describe('blog', () => {
  test('a card opens its post, and the post links back to the list and its brand', async ({
    page,
  }) => {
    await page.goto('/blog/');
    await page.locator('.alz-postcard').first().click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'The store that ends in a message',
    );
    const breadcrumb = page.getByRole('navigation', { name: 'Breadcrumb' });
    await expect(
      breadcrumb.getByRole('link', { name: 'Zirqi' }),
    ).toHaveAttribute('href', '/zirqi');
    await breadcrumb.getByRole('link', { name: 'Blog' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'Notes from the workshop',
    );
  });

  test('a post opens in the other language and says so to search engines', async ({
    page,
  }) => {
    await page.goto(POST);
    await expect(page.locator('link[hreflang="es"]')).toHaveAttribute(
      'href',
      /\/es\/blog\/store-that-ends-in-a-message$/,
    );
    await page.getByRole('link', { name: 'Español' }).click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'es');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'La tienda que termina en un mensaje',
    );
    await expect(
      page.getByRole('navigation', { name: 'Principal' }).getByText('Blog'),
    ).toHaveAttribute('aria-current', 'page');
  });

  test('the contents of a post lead to its headings', async ({ page }) => {
    await page.goto(POST);
    const contents = page.getByRole('navigation', { name: 'In this post' });
    await expect(contents.getByRole('link')).toHaveCount(4);
    await contents.getByRole('link', { name: 'Under the counter' }).click();
    await expect(
      page.getByRole('heading', { name: 'Under the counter' }),
    ).toBeInViewport();
  });

  test('the feed links to the post', async ({ request }) => {
    const feed = await (await request.get('/rss.xml')).text();
    expect(feed).toContain('/blog/store-that-ends-in-a-message');
  });
});
