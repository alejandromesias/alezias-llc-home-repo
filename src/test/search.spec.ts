import {
  type APIRequestContext,
  expect,
  type Page,
  test,
} from '@playwright/test';
import { siteConfig } from '../config/site.config';

/**
 * What the built pages tell search engines: the language links, the Open Graph locales, the company's structured data,
 * the sitemap's alternates, and a title and description of its own for every page in each language.
 */

const SITE = siteConfig.url;
const HOME = ['/', '/es'];

interface Alternate {
  hreflang: string;
  href: string;
}

interface SitemapPage {
  path: string;
  alternates: Alternate[];
}

/** The pages the sitemap lists, each with the alternates it names for it. */
async function sitemapPages(
  request: APIRequestContext,
): Promise<SitemapPage[]> {
  const xml = await (await request.get('/sitemap-0.xml')).text();
  const entries = [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(
    (match) => match[1] ?? '',
  );
  expect(entries.length).toBeGreaterThan(2);

  return entries.map((entry) => {
    const [loc = ''] = [...entry.matchAll(/<loc>([^<]+)<\/loc>/g)].map(
      (match) => match[1] ?? '',
    );
    const alternates = [
      ...entry.matchAll(
        /<xhtml:link rel="alternate" hreflang="([^"]+)" href="([^"]+)"\/>/g,
      ),
    ].map((match) => ({ hreflang: match[1] ?? '', href: match[2] ?? '' }));
    return { path: new URL(loc).pathname, alternates };
  });
}

/** The alternate links of the page that is open. */
function alternatesOf(page: Page): Promise<Alternate[]> {
  return page.evaluate(() =>
    Array.from(document.querySelectorAll('link[rel="alternate"]'), (link) => ({
      hreflang: link.getAttribute('hreflang') ?? '',
      href: link.getAttribute('href') ?? '',
    })),
  );
}

test('the home pages name each other, and English as x-default', async ({
  page,
}) => {
  const expected = [
    { hreflang: 'en-US', href: SITE },
    { hreflang: 'es', href: `${SITE}/es` },
    { hreflang: 'x-default', href: SITE },
  ];
  for (const path of HOME) {
    await page.goto(path);
    expect(await alternatesOf(page), path).toEqual(expected);
  }
});

test('the sitemap names the same alternates as each page', async ({
  page,
  request,
}) => {
  // The sitemap writes the root with a trailing slash. It is the same address, so both sides are read as URLs.
  // The order of the links means nothing, so both sides are sorted by language.
  const read = (alternates: Alternate[]): Alternate[] =>
    alternates
      .map(({ hreflang, href }) => ({ hreflang, href: new URL(href).href }))
      .toSorted((a, b) => a.hreflang.localeCompare(b.hreflang));
  for (const entry of await sitemapPages(request)) {
    await page.goto(entry.path);
    expect(read(await alternatesOf(page)), entry.path).toEqual(
      read(entry.alternates),
    );
  }
});

test('the Open Graph locale names the language and the other one', async ({
  page,
}) => {
  await page.goto('/');
  await expect(page.locator('meta[property="og:locale"]')).toHaveAttribute(
    'content',
    'en_US',
  );
  await expect(
    page.locator('meta[property="og:locale:alternate"]'),
  ).toHaveAttribute('content', 'es_EC');

  await page.goto('/es');
  await expect(page.locator('meta[property="og:locale"]')).toHaveAttribute(
    'content',
    'es_EC',
  );
  await expect(
    page.locator('meta[property="og:locale:alternate"]'),
  ).toHaveAttribute('content', 'en_US');
});

test('the home pages describe the company, in their language', async ({
  page,
}) => {
  for (const path of HOME) {
    await page.goto(path);
    const description =
      (await page
        .locator('meta[name="description"]')
        .getAttribute('content')) ?? '';
    const schemas = await page.evaluate(() =>
      Array.from(
        document.querySelectorAll('script[type="application/ld+json"]'),
        (script) =>
          JSON.parse(script.textContent ?? '') as Record<string, unknown>,
      ),
    );

    expect(
      schemas.find((schema) => schema['@type'] === 'Organization'),
      path,
    ).toEqual({
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: 'Alezias',
      legalName: 'Alezias LLC',
      url: SITE,
      description,
      email: 'contact@alezias.com',
      telephone: '+1 (229) 466-2099',
      address: {
        '@type': 'PostalAddress',
        streetAddress: '30 N Gould St Ste N',
        addressLocality: 'Sheridan',
        addressRegion: 'WY',
        postalCode: '82801',
        addressCountry: 'US',
      },
      founder: {
        '@type': 'Person',
        name: 'Alejandro Mesías',
        sameAs: 'https://www.linkedin.com/in/alejandro-mesias-b8312757/',
      },
    });
  }
});

test('every page has its own title and description in its language', async ({
  page,
  request,
}) => {
  const paths = [
    ...(await sitemapPages(request)).map((entry) => entry.path),
    // The 404 pages are not in the sitemap, but they have words of their own too.
    '/404',
    '/es/404',
  ];
  const owner = new Map<string, string>();
  const missing: string[] = [];
  const repeated: string[] = [];

  for (const path of paths) {
    await page.goto(path);
    const { lang, title, description } = await page.evaluate(() => ({
      lang: document.documentElement.lang,
      title: document.title,
      description:
        document
          .querySelector('meta[name="description"]')
          ?.getAttribute('content') ?? '',
    }));
    for (const [kind, value] of [
      ['title', title],
      ['description', description],
    ] as const) {
      if (value === '') {
        missing.push(`${path} has no ${kind}`);
        continue;
      }
      const key = `${lang} ${kind}: ${value}`;
      const first = owner.get(key);
      if (first) repeated.push(`${path} repeats ${first}: ${value}`);
      else owner.set(key, path);
    }
  }

  expect(missing).toEqual([]);
  expect(repeated).toEqual([]);
});
