import { expect, test } from '@playwright/test';
import { siteConfig } from '../config/site.config';

/**
 * Every address the built site names is written without a trailing slash, the form the sitemap and the Worker use.
 * The root is the one exception: its path is "/". The check reads the built pages, the sitemap, the feed and llms.txt.
 */

const SITE_ORIGIN = new URL(siteConfig.url).origin;

/** The first group of each match of the pattern. */
function valuesIn(text: string, pattern: RegExp): string[] {
  return [...text.matchAll(pattern)].map((match) => match[1] ?? '');
}

/** The address as a URL when it belongs to this site: the one under test, or the published one. Other sites are not checked. */
function ownUrl(value: string, base: string): URL | undefined {
  const url = new URL(value, base);
  const ours =
    url.origin === new URL(base).origin || url.origin === SITE_ORIGIN;
  return ours ? url : undefined;
}

/** Whether the path ends in a slash. The root's path is "/", which is not counted. */
function endsWithSlash(url: URL): boolean {
  return url.pathname !== '/' && url.pathname.endsWith('/');
}

test('no address the site names ends in a slash', async ({ page, request }) => {
  const sitemap = await (await request.get('/sitemap-0.xml')).text();
  const feed = await (await request.get('/rss.xml')).text();
  const llms = await (await request.get('/llms.txt')).text();

  const pages = [
    ...valuesIn(sitemap, /<loc>([^<]+)<\/loc>/g).map(
      (loc) => new URL(loc).pathname,
    ),
    // The 404 pages name their own addresses too.
    '/404',
    '/es/404',
  ];
  expect(pages.length).toBeGreaterThan(2);

  const offenders: string[] = [];
  const check = (source: string, value: string, base: string): void => {
    const url = ownUrl(value, base);
    if (url && endsWithSlash(url)) offenders.push(`${source} names ${value}`);
  };

  for (const value of valuesIn(sitemap, /<loc>([^<]+)<\/loc>/g)) {
    check('sitemap', value, siteConfig.url);
  }
  for (const value of valuesIn(sitemap, /href="([^"]+)"/g)) {
    check('sitemap alternate', value, siteConfig.url);
  }
  for (const value of valuesIn(feed, /<link>([^<]+)<\/link>/g)) {
    check('feed link', value, siteConfig.url);
  }
  for (const value of valuesIn(feed, /<guid[^>]*>([^<]+)<\/guid>/g)) {
    check('feed guid', value, siteConfig.url);
  }
  for (const value of valuesIn(llms, /\]\(([^)]+)\)/g)) {
    check('llms.txt', value, siteConfig.url);
  }

  for (const path of pages) {
    await page.goto(path);
    const values = await page.evaluate(() => {
      const read = (selector: string, attribute: string): string[] =>
        Array.from(
          document.querySelectorAll(selector),
          (element) => element.getAttribute(attribute) ?? '',
        );
      return [
        ...read('a[href]', 'href'),
        ...read('link[rel="canonical"], link[rel="alternate"]', 'href'),
        ...read('meta[property="og:url"]', 'content'),
      ];
    });
    for (const value of values) {
      check(`page ${path}`, value, page.url());
    }
  }

  expect(offenders).toEqual([]);
});
