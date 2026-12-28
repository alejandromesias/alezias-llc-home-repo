import { expect, test } from '@playwright/test';

// Site search (Pagefind) covers the whole site, not only the docs. Starlight marks its pages with
// data-pagefind-body, so every other page must carry the mark too (BaseLayout's <main>).
test.describe('site search', () => {
  test('finds a blog post and a docs page', async ({ page }) => {
    test.setTimeout(60_000);
    const resultHrefs = async (query: string) => {
      await page.goto('/about/', { waitUntil: 'networkidle' });
      await page.keyboard.press('Control+k');
      const input = page.locator('#search-modal input').first();
      await expect(input).toBeVisible();
      await input.fill(query);
      const links = page.locator('#search-modal .pagefind-ui__result-link');
      await expect(links.first()).toBeVisible({ timeout: 30_000 });
      return links.evaluateAll((as) =>
        as.map((a) => a.getAttribute('href') ?? ''),
      );
    };

    expect(await resultHrefs('Madrugal')).toContain(
      '/blog/store-that-ends-in-a-message/',
    );
    expect(await resultHrefs('guide')).toContain('/docs/guides/first-guide/');
  });

  test('the 404 page is not indexed', async ({ page }) => {
    await page.goto('/404.html', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('main[data-pagefind-body]')).toHaveCount(0);
  });
});
