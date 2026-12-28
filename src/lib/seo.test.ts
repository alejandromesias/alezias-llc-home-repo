import { describe, expect, it } from 'vitest';
import {
  canonicalUrl,
  hreflangLinks,
  jsonLdFAQ,
  jsonLdService,
  jsonLdWebSite,
  ogMeta,
} from './seo';

describe('canonicalUrl', () => {
  it('joins the site URL and the path, without a trailing slash', () => {
    expect(canonicalUrl('en', '/about/')).toBe('https://alezias.com/about');
    expect(canonicalUrl('en', '/blog/a-post')).toBe(
      'https://alezias.com/blog/a-post',
    );
  });

  it('gives the bare site URL for the home page', () => {
    expect(canonicalUrl('en', '/')).toBe('https://alezias.com');
  });
});

describe('hreflangLinks', () => {
  it('lists every language of a translated page', () => {
    const links = [
      { rel: 'alternate', href: 'https://alezias.com', hreflang: 'en' },
      { rel: 'alternate', href: 'https://alezias.com/es', hreflang: 'es' },
    ];
    expect(hreflangLinks('/')).toEqual(links);
    expect(hreflangLinks('/es/')).toEqual(links);
  });

  it('lists English alone for a page that is not translated', () => {
    expect(hreflangLinks('/services/')).toEqual([
      {
        rel: 'alternate',
        href: 'https://alezias.com/services',
        hreflang: 'en',
      },
    ]);
  });
});

describe('jsonLdWebSite', () => {
  it('describes the site in the page locale', () => {
    expect(
      jsonLdWebSite({ title: 'x', description: 'y', locale: 'en', path: '/' }),
    ).toEqual({
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'Alezias',
      url: 'https://alezias.com',
      description:
        'Alezias LLC, a Wyoming company operating in Ecuador, builds online stores, develops AnangkeCMS and runs the Whiskerfolk shirt brand.',
      inLanguage: 'en',
    });
  });
});

describe('ogMeta', () => {
  const meta = {
    title: 'About',
    description: 'About Alezias',
    locale: 'en' as const,
    path: '/about',
  };

  it('sets the Open Graph and Twitter tags', () => {
    const tags = ogMeta(meta);
    expect(tags['og:title']).toBe('About');
    expect(tags['og:description']).toBe('About Alezias');
    expect(tags['og:url']).toBe('https://alezias.com/about');
    expect(tags['og:site_name']).toBe('Alezias');
    expect(tags['twitter:card']).toBe('summary_large_image');
  });

  it('uses the given image with its size', () => {
    const tags = ogMeta({ ...meta, image: 'https://alezias.com/og/a.png' });
    expect(tags['og:image']).toBe('https://alezias.com/og/a.png');
    expect(tags['og:image:secure_url']).toBe('https://alezias.com/og/a.png');
    expect(tags['og:image:width']).toBe('1200');
    expect(tags['og:image:height']).toBe('630');
  });

  it.each(['/og/home/en', '/_astro/editor.a1b2.png'])(
    'gives the whole address of the image at %s',
    (path) => {
      const tags = ogMeta({ ...meta, image: path });
      expect(tags['og:image']).toBe(`https://alezias.com${path}`);
      expect(tags['og:image:secure_url']).toBe(`https://alezias.com${path}`);
    },
  );

  it('states the size of a picture that brings its own', () => {
    const tags = ogMeta({
      ...meta,
      image: '/_astro/editor.png',
      imageSize: { width: 1400, height: 860 },
    });
    expect(tags['og:image:width']).toBe('1400');
    expect(tags['og:image:height']).toBe('860');
  });

  it('falls back to the page URL when no image is given', () => {
    expect(ogMeta(meta)['og:image']).toBe('https://alezias.com/about');
  });

  it('sets no image when there is neither an image nor a path', () => {
    expect(ogMeta({ ...meta, path: '' })['og:image']).toBeUndefined();
  });
});

describe('jsonLdService', () => {
  it('names Alezias as the provider', () => {
    expect(
      jsonLdService({
        name: 'Example',
        description: 'An example line',
        locale: 'en',
        url: 'https://alezias.com/services/example-line',
      }),
    ).toEqual({
      '@context': 'https://schema.org',
      '@type': 'Service',
      name: 'Example',
      description: 'An example line',
      url: 'https://alezias.com/services/example-line',
      inLanguage: 'en',
      provider: { '@type': 'Organization', name: 'Alezias' },
    });
  });
});

describe('jsonLdFAQ', () => {
  it('turns each question into a Question with its accepted Answer', () => {
    expect(jsonLdFAQ([{ question: 'Q1?', answer: 'A1' }])).toEqual({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: [
        {
          '@type': 'Question',
          name: 'Q1?',
          acceptedAnswer: { '@type': 'Answer', text: 'A1' },
        },
      ],
    });
  });
});
