import { expect, test } from '@playwright/test';

test.describe('blog listing + detail', () => {
  test('blog listing shows at least one post card', async ({ page }) => {
    test.setTimeout(60_000);
    await page.goto('/blog', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('.blog-card').first()).toBeVisible({
      timeout: 30_000,
    });
  });

  test('clicking a blog card navigates to the post', async ({ page }) => {
    test.setTimeout(60_000);
    await page.goto('/blog', { waitUntil: 'domcontentloaded' });
    const firstCardLink = page.locator('.blog-card__title a').first();
    await expect(firstCardLink).toBeVisible({ timeout: 30_000 });
    await firstCardLink.click();
    await expect(page.locator('h1').first()).toBeVisible({ timeout: 30_000 });
  });

  test('blog detail page exposes share buttons', async ({ page }) => {
    test.setTimeout(60_000);
    await page.goto('/blog/welcome', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('h1').first()).toBeVisible({ timeout: 30_000 });
    // The native-share button stays hidden where navigator.share is missing
    // (e.g. headless Chromium); the copy-link button is always shown.
    await expect(page.locator('.share-buttons [data-share-copy]')).toBeVisible({
      timeout: 30_000,
    });
  });
});

test.describe('blog tag + pagination routes', () => {
  test('tag page only lists posts carrying that tag', async ({ page }) => {
    test.setTimeout(60_000);
    // Every card on a tag page carries the tag. The placeholder content has one post (welcome, tagged "news");
    // add a negative case (a post without the tag must be absent) once there is a second post.
    const response = await page.goto('/blog/tag/news', {
      waitUntil: 'domcontentloaded',
    });
    expect(response?.status()).toBe(200);

    const cards = page.locator('.blog-card');
    await expect(cards.first()).toBeVisible({ timeout: 30_000 });
    const count = await cards.count();
    expect(count).toBeGreaterThan(0);

    for (let i = 0; i < count; i++) {
      const tagLinks = cards.nth(i).locator('.blog-tags a');
      await expect(tagLinks.filter({ hasText: /^news$/i })).toHaveCount(1);
    }

    await expect(
      page.locator('.blog-card__title a[href="/blog/welcome"]'),
    ).toHaveCount(1);

    await expect(page.locator('.blog-list__count')).toContainText(
      `${count} article`,
    );
    await expect(
      page.locator('.blog-list__tags a[aria-current="page"]'),
    ).toHaveText(/news/i);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      /\/blog\/tag\/news$/,
    );
  });

  test('tag links on cards point at static tag routes', async ({ page }) => {
    test.setTimeout(60_000);
    await page.goto('/blog', { waitUntil: 'domcontentloaded' });
    const tagLink = page.locator('.blog-card .blog-tags a').first();
    await expect(tagLink).toBeVisible({ timeout: 30_000 });
    const href = await tagLink.getAttribute('href');
    expect(href).toMatch(/^\/blog\/tag\/[a-z0-9-]+$/);

    await tagLink.click();
    await expect(page).toHaveURL(new RegExp(`${href}$`));
    await expect(page.locator('.blog-card').first()).toBeVisible({
      timeout: 30_000,
    });
  });
});
