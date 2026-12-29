import { describe, expect, it } from 'vitest';
import {
  canonicalUrl,
  hreflangLinks,
  jsonLdOrganization,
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
  it('lists every language of a translated page, and English as x-default', () => {
    const links = [
      { rel: 'alternate', href: 'https://alezias.com', hreflang: 'en-US' },
      { rel: 'alternate', href: 'https://alezias.com/es', hreflang: 'es' },
      { rel: 'alternate', href: 'https://alezias.com', hreflang: 'x-default' },
    ];
    expect(hreflangLinks('/')).toEqual(links);
    expect(hreflangLinks('/es/')).toEqual(links);
  });

  it('lists English alone, and as x-default, for a page that is not translated', () => {
    expect(hreflangLinks('/services/')).toEqual([
      {
        rel: 'alternate',
        href: 'https://alezias.com/services',
        hreflang: 'en-US',
      },
      {
        rel: 'alternate',
        href: 'https://alezias.com/services',
        hreflang: 'x-default',
      },
    ]);
  });
});

describe('jsonLdWebSite', () => {
  it('describes the site with the given description, in the page locale', () => {
    expect(jsonLdWebSite({ locale: 'en', description: 'Site text' })).toEqual({
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'Alezias',
      url: 'https://alezias.com',
      description: 'Site text',
      inLanguage: 'en',
    });
  });
});

describe('jsonLdOrganization', () => {
  it('states the company facts the site publishes', () => {
    expect(jsonLdOrganization('Site text')).toEqual({
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: 'Alezias',
      legalName: 'Alezias LLC',
      url: 'https://alezias.com',
      description: 'Site text',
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

  it('names the locale of the page and the other language of a translated page', () => {
    const home = { ...meta, path: '/' };
    expect(ogMeta({ ...home, locale: 'en' })['og:locale']).toBe('en_US');
    expect(ogMeta({ ...home, locale: 'en' })['og:locale:alternate']).toBe(
      'es_EC',
    );
    expect(ogMeta({ ...home, locale: 'es' })['og:locale']).toBe('es_EC');
    expect(ogMeta({ ...home, locale: 'es' })['og:locale:alternate']).toBe(
      'en_US',
    );
  });

  it('names no other language for a page that is not translated', () => {
    expect(ogMeta(meta)['og:locale:alternate']).toBeUndefined();
  });

  it('names no address and no other language for a page search engines leave out', () => {
    const tags = ogMeta({ ...meta, path: '/', searchable: false });
    expect(tags['og:url']).toBeUndefined();
    expect(tags['og:locale:alternate']).toBeUndefined();
    expect(tags['og:title']).toBe('About');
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
