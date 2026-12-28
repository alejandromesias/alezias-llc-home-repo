import { expect, test } from '@playwright/test';

/** Small phones upright and on their side, a tablet and two laptop screens. */
const SCREENS = [
  { width: 360, height: 560 },
  { width: 360, height: 640 },
  { width: 640, height: 360 },
  { width: 667, height: 375 },
  { width: 844, height: 390 },
  { width: 768, height: 1024 },
  { width: 900, height: 600 },
  { width: 900, height: 700 },
  { width: 1024, height: 657 },
  { width: 1280, height: 640 },
  { width: 1440, height: 800 },
];

const PAGES = [
  '/',
  '/es/',
  '/es/whiskerfolk/',
  '/anangkecms/',
  '/zirqi/',
  '/es/zirqi/',
  '/es/anangkecms/',
  '/es/404.html',
];

test.describe('page openings', () => {
  // Measured at rest: a block still rising would move between two measurements
  test.use({ contextOptions: { reducedMotion: 'reduce' } });

  for (const screen of SCREENS) {
    const size = `${screen.width}x${screen.height}`;

    test(`the next section shows below each one at ${size}`, async ({
      page,
    }) => {
      await page.setViewportSize(screen);
      for (const path of PAGES) {
        await page.goto(path);
        const opening = await page.locator('.alz-hero').boundingBox();
        expect(opening?.y ?? 0, path).toBeGreaterThan(0);
        expect(
          (opening?.y ?? 0) + (opening?.height ?? screen.height),
          path,
        ).toBeLessThan(screen.height - 20);
        // The store page leaves its picture out where it could not be read
        const picture = page.locator('.alz-hero__picture');
        if (await picture.isVisible()) {
          const box = await picture.boundingBox();
          expect(box?.height ?? 0, path).toBeGreaterThanOrEqual(90);
        }
      }
    });
  }

  test('the store picture stays readable above its caption on a short phone', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 360, height: 640 });
    await page.goto('/es/zirqi/');
    const shot = await page.locator('.alz-hero img').boundingBox();
    const caption = await page.locator('.alz-hero figcaption').boundingBox();
    expect(shot?.height ?? 0).toBeGreaterThanOrEqual(64);
    expect((shot?.y ?? 0) + (shot?.height ?? 0)).toBeLessThanOrEqual(
      caption?.y ?? 0,
    );
  });

  test('the article shows below the opening of a post on a phone', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 664 });
    await page.goto('/blog/store-that-ends-in-a-message/');
    await expect(page.getByText('In this post')).toBeInViewport();
  });
});
