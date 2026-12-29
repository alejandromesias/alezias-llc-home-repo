import { expect, test } from '@playwright/test';

test.describe('privacy policy', () => {
  test('opens from the footer and keeps its language', async ({ page }) => {
    await page.goto('/es');
    await page.getByRole('link', { name: 'Privacidad' }).click();
    await expect(page).toHaveURL(/\/es\/privacy\/?$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'Política de privacidad',
    );
    await page.getByRole('link', { name: 'English' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'Privacy Policy',
    );
  });

  test('the last entry of the contents can be reached in a short window', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 600 });
    await page.goto('/es/privacy');
    await page.evaluate(() => window.scrollTo(0, 900));
    const last = page.locator('.policy__contents a').last();
    await last.focus();
    await expect(last).toBeInViewport({ ratio: 1 });
  });

  // The focus outline sits outside the link, and a scrolling list hides whatever passes its edges.
  for (const hasTouch of [false, true]) {
    test.describe(hasTouch ? 'with a touch screen' : 'with a mouse', () => {
      test.use({ hasTouch });

      test('every entry of the contents shows its whole focus outline', async ({
        page,
      }) => {
        await page.setViewportSize({ width: 1280, height: 600 });
        await page.goto('/es/privacy');
        await page.evaluate(() => window.scrollTo(0, 900));
        const links = page.locator('.policy__contents a');
        const count = await links.count();
        const down = [...Array(count).keys()];
        const up = [...down].reverse().slice(1);
        await links.first().focus();
        for (const [step, index] of [...down, ...up].entries()) {
          if (step > 0) {
            await page.keyboard.press(step < count ? 'Tab' : 'Shift+Tab');
          }
          const link = links.nth(index);
          await expect(link).toBeFocused();
          await expect(link).toHaveCSS('outline-style', 'solid');
          const spare = await link.evaluate((entry) => {
            const { outlineWidth, outlineOffset } = getComputedStyle(entry);
            const reach = parseFloat(outlineWidth) + parseFloat(outlineOffset);
            const box = entry.getBoundingClientRect();
            const list = entry.parentElement;
            const top =
              (list?.getBoundingClientRect().top ?? 0) + (list?.clientTop ?? 0);
            const bottom = top + (list?.clientHeight ?? 0);
            return Math.min(box.top - top, bottom - box.bottom) - reach;
          });
          expect(spare, `entry ${index + 1}`).toBeGreaterThanOrEqual(-1);
        }
      });
    });
  }

  // The policy rules out tracking. Reading a page stores nothing, and picking a language keeps that one choice on
  // the device: if anything else starts to be stored, read the policy again.
  test('the site stores nothing in the browser but the chosen language', async ({
    page,
    context,
  }) => {
    const stored = () =>
      page.evaluate(() => [
        ...Object.keys(localStorage),
        ...Object.keys(sessionStorage),
      ]);
    for (const path of ['/', '/whiskerfolk', '/anangkecms', '/zirqi']) {
      await page.goto(path);
      expect(await stored(), path).toEqual([]);
    }
    await page.locator('.alz-bar__lang a[hreflang="es"]').click();
    await expect(page).toHaveURL(/\/es\/zirqi$/);
    expect(await stored()).toEqual(['alezias-language']);
    expect(await context.cookies()).toEqual([]);
  });
});
