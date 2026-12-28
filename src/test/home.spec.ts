import { expect, test } from '@playwright/test';

test.describe('home page', () => {
  test('each language links to the other and marks its own', async ({
    page,
  }) => {
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await page.getByRole('link', { name: 'Español' }).click();
    await expect(page).toHaveURL(/\/es\/$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'es');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'Construimos tiendas en línea y las herramientas que hay detrás',
    );
    await page.getByRole('link', { name: 'English' }).click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  });

  test('a shared link shows a picture in the language of the page', async ({
    page,
    request,
  }) => {
    for (const [path, name] of [
      ['/', 'share-en'],
      ['/es/', 'share-es'],
    ]) {
      await page.goto(path);
      const address = await page
        .locator('meta[property="og:image"]')
        .getAttribute('content');
      expect(address).toContain(name);
      const picture = await request.get(new URL(address ?? '').pathname);
      expect(picture.headers()['content-type']).toBe('image/png');
    }
  });

  test('the moving strip can be paused', async ({ page }) => {
    await page.goto('/');
    const track = page.locator('.alz-ticker__track');
    await expect(track).toHaveCSS('animation-play-state', 'running');
    await page
      .getByRole('checkbox', { name: 'Pause the moving strip' })
      .check();
    await expect(track).toHaveCSS('animation-play-state', 'paused');
  });

  test('the moving strip has no empty stretch on a very wide screen', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 3840, height: 1600 });
    for (const path of ['/', '/es/']) {
      await page.goto(path);
      const half = await page
        .locator('.alz-ticker__track')
        .evaluate((track) => track.scrollWidth / 2);
      expect(half, path).toBeGreaterThan(3840);
    }
  });

  test('the empty roof stops blinking by itself', async ({ page }) => {
    await page.goto('/');
    const roof = page.locator('.alz-roofs__empty');
    await expect(roof).toHaveCSS('animation-iteration-count', '1');
    await roof.scrollIntoViewIfNeeded();
    await expect(roof).toHaveCSS('animation-iteration-count', '3');
  });

  test('the brand rooms leave their names showing', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');
    const rooms = page.locator('.alz-stack__room');
    await expect(rooms).toHaveCount(3);
    await rooms.last().evaluate((room) => {
      const top = room.getBoundingClientRect().top - 190;
      window.scrollBy({ top, behavior: 'instant' });
    });
    const tops = await rooms.evaluateAll((all) =>
      all.map((room) => Math.round(room.getBoundingClientRect().top)),
    );
    expect(tops).toEqual([70, 130, 190]);
  });

  test('each brand card opens its page from the title and the picture', async ({
    page,
  }) => {
    await page.goto('/');
    const card = page.locator('.alz-stack__room[data-theme="zirqi"]');
    await expect(
      card.getByRole('link', { name: 'Open the demo store' }),
    ).toHaveAttribute('href', 'https://madrugal.zirqi.com/');
    await card
      .getByRole('link', { name: 'Your store, open all night' })
      .click();
    await expect(page).toHaveURL(/\/zirqi\/?$/);
    await page.goBack();
    await card.locator('img').click();
    await expect(page).toHaveURL(/\/zirqi\/?$/);
  });

  test('a whole brand card fits on a phone screen', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 640 });
    await page.goto('/es/');
    for (const card of await page.locator('.alz-stack__room').all()) {
      const box = await card.boundingBox();
      expect(box?.height).toBeLessThanOrEqual(640 - 70);
    }
  });

  for (const path of [
    '/',
    '/es/',
    '/whiskerfolk/',
    '/es/whiskerfolk/',
    '/anangkecms/',
    '/es/anangkecms/',
    '/zirqi/',
    '/es/zirqi/',
    '/blog/',
    '/es/blog/',
    '/blog/store-that-ends-in-a-message/',
    '/es/blog/store-that-ends-in-a-message/',
    '/privacy/',
    '/es/privacy/',
  ]) {
    for (const width of [320, 390, 820]) {
      test(`nothing is wider than a ${width}px screen on ${path}`, async ({
        page,
      }) => {
        await page.setViewportSize({ width, height: 844 });
        await page.goto(path);
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth),
        ).toBe(width);
      });
    }
  }

  test('the newest posts of the blog open from the page', async ({ page }) => {
    await page.goto('/es/');
    await expect(
      page.getByRole('heading', { name: 'Desde el taller' }),
    ).toBeVisible();
    await page.locator('.alz-postcard').first().click();
    await expect(page).toHaveURL(/\/es\/blog\/[a-z-]+\/?$/);
  });

  test('the small links are large enough for a finger on a phone', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/whiskerfolk/');
    const links = page.locator(
      '.alz-footer a, .alz-bar__lang a, .alz-product a',
    );
    await expect(links).toHaveCount(11);
    for (const link of await links.all()) {
      const box = await link.boundingBox();
      expect(box?.width).toBeGreaterThanOrEqual(44);
      expect(box?.height).toBeGreaterThanOrEqual(44);
    }
  });

  test('the menu button stays inside the margin of the narrowest phone', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 844 });
    await page.goto('/');
    const box = await page.locator('[data-phone-menu] summary').boundingBox();
    expect((box?.x ?? 0) + (box?.width ?? 0)).toBeLessThanOrEqual(320 - 14);
  });

  test('a link shows that the pointer is over it on every brand', async ({
    page,
  }) => {
    for (const path of ['/', '/whiskerfolk/', '/anangkecms/', '/zirqi/']) {
      await page.goto(path);
      const link = page.locator('.alz-footer a').last();
      await expect(link, path).toHaveCSS('text-decoration-line', 'underline');
      await link.hover();
      await expect(link, path).toHaveCSS('text-decoration-thickness', '3px');
    }
  });

  test('the phone menu closes over the section it opens', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    await page.locator('[data-phone-menu] summary').click();
    const menu = page.getByRole('navigation', { name: 'Phone menu' });
    await expect(menu).toBeVisible();
    await menu.getByRole('link', { name: 'About' }).click();
    await expect(menu).toBeHidden();
    await expect(
      page.getByRole('heading', { name: 'Who you will be working with' }),
    ).toBeInViewport();
  });
});
