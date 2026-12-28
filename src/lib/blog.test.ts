import { afterEach, describe, expect, it, vi } from 'vitest';
import { getPosts, postPath } from './blog';

// The content layer is the one thing replaced: getCollection filters these posts as Astro does.
const post = (id: string, locale: string, day: string, draft = false) => ({
  id,
  data: { locale, publishDate: new Date(day), draft },
});
const posts = [
  post('oldest', 'en', '2026-01-01'),
  post('newest', 'en', '2026-06-01'),
  post('es/newest', 'es', '2026-06-01'),
  post('a-draft', 'en', '2026-07-01', true),
];

vi.mock('astro:content', () => ({
  getCollection: vi.fn(
    async (_name: string, filter: (entry: (typeof posts)[number]) => boolean) =>
      posts.filter(filter),
  ),
}));

afterEach(() => {
  vi.unstubAllEnvs();
});

const ids = (list: { id: string }[]) => list.map(({ id }) => id);

describe('getPosts', () => {
  it('lists the posts of a language, newest first, with the drafts while writing', async () => {
    expect(ids(await getPosts('en'))).toEqual(['a-draft', 'newest', 'oldest']);
    expect(ids(await getPosts('es'))).toEqual(['es/newest']);
  });

  it('leaves the drafts out of a production build', async () => {
    vi.stubEnv('PROD', true);
    expect(ids(await getPosts('en'))).toEqual(['newest', 'oldest']);
  });
});

describe('postPath', () => {
  it('gives a post and its translation the same path', () => {
    expect(postPath({ id: 'a-post' })).toBe('/blog/a-post');
    expect(postPath({ id: 'es/a-post' })).toBe('/blog/a-post');
  });
});
