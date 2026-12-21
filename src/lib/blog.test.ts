import { afterEach, describe, expect, it, vi } from 'vitest';
import { blogListPath, getBlogListing, getTagSlugs, paginate } from './blog';

describe('paginate', () => {
  const items = [1, 2, 3, 4, 5, 6, 7];

  it('returns the first page slice', () => {
    const result = paginate(items, 1, 3);
    expect(result.posts).toEqual([1, 2, 3]);
    expect(result.currentPage).toBe(1);
    expect(result.totalPages).toBe(3);
    expect(result.hasNext).toBe(true);
    expect(result.hasPrev).toBe(false);
  });

  it('returns a middle page with prev + next', () => {
    const result = paginate(items, 2, 3);
    expect(result.posts).toEqual([4, 5, 6]);
    expect(result.hasNext).toBe(true);
    expect(result.hasPrev).toBe(true);
  });

  it('returns the last page without next', () => {
    const result = paginate(items, 3, 3);
    expect(result.posts).toEqual([7]);
    expect(result.hasNext).toBe(false);
    expect(result.hasPrev).toBe(true);
  });

  it('clamps a page below 1 to page 1', () => {
    const result = paginate(items, 0, 3);
    expect(result.currentPage).toBe(1);
  });

  it('handles an empty list', () => {
    const result = paginate([], 1, 3);
    expect(result.posts).toEqual([]);
    expect(result.totalPages).toBe(1);
    expect(result.hasNext).toBe(false);
    expect(result.hasPrev).toBe(false);
  });
});

// The content layer is the one thing replaced: getCollection returns these posts; the listing logic runs for real.
const posts = [
  {
    id: 'old-news',
    data: { locale: 'en', publishDate: '2025-01-01', tags: ['News'] },
  },
  {
    id: 'featured-guide',
    data: {
      locale: 'en',
      publishDate: '2025-03-01',
      tags: ['Guides', 'News'],
      featured: true,
    },
  },
  {
    id: 'newest',
    data: { locale: 'en', publishDate: '2025-06-01', tags: ['Cloud Flare'] },
  },
  {
    id: 'a-draft',
    data: {
      locale: 'en',
      publishDate: '2025-07-01',
      tags: ['News'],
      draft: true,
    },
  },
];

vi.mock('astro:content', () => ({
  getCollection: vi.fn(async () => posts),
}));

afterEach(() => {
  vi.unstubAllEnvs();
});

const ids = (list: { id: string }[]) => list.map((post) => post.id);

describe('getBlogListing', () => {
  it('lists posts newest first, drafts included outside production', async () => {
    const listing = await getBlogListing('en');
    expect(ids(listing.posts)).toEqual([
      'a-draft',
      'newest',
      'featured-guide',
      'old-news',
    ]);
  });

  it('leaves drafts out of a production build', async () => {
    vi.stubEnv('PROD', true);
    const listing = await getBlogListing('en');
    expect(ids(listing.posts)).toEqual([
      'newest',
      'featured-guide',
      'old-news',
    ]);
    expect(listing.tags).toEqual(['Cloud Flare', 'Guides', 'News']);
  });

  it('splits out the featured post and keeps the rest in order', async () => {
    vi.stubEnv('PROD', true);
    const listing = await getBlogListing('en');
    expect(listing.featured?.id).toBe('featured-guide');
    expect(ids(listing.rest)).toEqual(['newest', 'old-news']);
  });

  it('filters by tag, matching the slug ("cloud-flare" finds "Cloud Flare")', async () => {
    const listing = await getBlogListing('en', 'cloud-flare');
    expect(ids(listing.posts)).toEqual(['newest']);
    expect(listing.featured?.id).toBe('newest');
    expect(listing.rest).toEqual([]);
  });

  it('has no featured post and no rest when no post matches', async () => {
    const listing = await getBlogListing('en', 'missing');
    expect(listing.posts).toEqual([]);
    expect(listing.featured).toBeUndefined();
    expect(listing.rest).toEqual([]);
  });
});

describe('getTagSlugs', () => {
  it('returns one entry per tag slug, most used first', async () => {
    vi.stubEnv('PROD', true);
    expect(await getTagSlugs('en')).toEqual([
      { slug: 'news', label: 'News' },
      { slug: 'cloud-flare', label: 'Cloud Flare' },
      { slug: 'guides', label: 'Guides' },
    ]);
  });
});

describe('blogListPath', () => {
  it('builds the listing, page and tag URLs', () => {
    expect(blogListPath('en')).toBe('/blog');
    expect(blogListPath('en', { page: 1 })).toBe('/blog');
    expect(blogListPath('en', { page: 2 })).toBe('/blog/page/2');
    expect(blogListPath('en', { tag: 'Cloud Flare' })).toBe(
      '/blog/tag/cloud-flare',
    );
    expect(blogListPath('en', { tag: 'astro', page: 3 })).toBe(
      '/blog/tag/astro/page/3',
    );
  });
});
