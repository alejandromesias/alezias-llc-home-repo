import type { APIRoute } from 'astro';
import { getEntry } from 'astro:content';
import { BRANDS } from '../config/brands.config';
import { siteConfig } from '../config/site.config';
import { t } from '../i18n/ui';
import { getPageContent } from '../lib/page-content';
import type { Locale } from '../lib/site-config';

export const prerender = true;

interface LlmLink {
  label: string;
  path: string;
  description: string;
}

/** The file lists the site in English, so each description is the English summary of its page. */
const locale: Locale = 'en';

async function corePages(): Promise<LlmLink[]> {
  const [home, whiskerfolk, anangkecms, zirqi, blog, privacy] =
    await Promise.all([
      getPageContent('home', locale),
      getPageContent('whiskerfolk', locale),
      getPageContent('anangkecms', locale),
      getPageContent('zirqi', locale),
      getPageContent('blogPage', locale),
      getEntry('pages', 'privacy'),
    ]);
  if (!privacy) {
    throw new Error('Missing content file: src/content/pages/privacy.md');
  }

  return [
    {
      label: t(locale, 'nav.home'),
      path: '/',
      description: home.meta.description,
    },
    {
      label: BRANDS.whiskerfolk.name,
      path: '/whiskerfolk',
      description: whiskerfolk.meta.description,
    },
    {
      label: BRANDS.anangkecms.name,
      path: '/anangkecms',
      description: anangkecms.meta.description,
    },
    {
      label: BRANDS.zirqi.name,
      path: '/zirqi',
      description: zirqi.meta.description,
    },
    {
      label: t(locale, 'nav.blog'),
      path: '/blog',
      description: blog.meta.description,
    },
    {
      label: t(locale, 'footer.privacy'),
      path: '/privacy',
      description: privacy.data.description,
    },
  ];
}

export const GET: APIRoute = async () => {
  const base = siteConfig.url.replace(/\/$/, '');
  const toUrl = (path: string) =>
    path.startsWith('http') ? path : `${base}${path}`;
  const section = (links: LlmLink[]) =>
    links
      .map((l) => `- [${l.label}](${toUrl(l.path)}): ${l.description}`)
      .join('\n');

  // The home page's description is the summary of the site.
  const summary = (await getPageContent('home', locale)).meta.description;

  const body = `# ${siteConfig.name}

> ${summary}

## Core Pages

${section(await corePages())}
`;

  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
