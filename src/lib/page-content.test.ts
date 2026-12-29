import { getEntry } from 'astro:content';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getPageContent } from './page-content';

vi.mock('astro:content', () => ({ getEntry: vi.fn() }));

const entry = vi.mocked(getEntry);

describe('getPageContent', () => {
  beforeEach(() => {
    entry.mockReset();
  });

  it.each([
    ['en', 'home'],
    ['es', 'es/home'],
  ] as const)('reads the file of the language %s', async (locale, id) => {
    const data = { title: id };
    entry.mockResolvedValue({ data } as never);

    await expect(getPageContent('home', locale)).resolves.toBe(data);
    expect(entry).toHaveBeenCalledWith('home', id);
  });

  it('fails, naming the file, when a language has none', async () => {
    entry.mockResolvedValue(undefined as never);

    await expect(getPageContent('shared', 'es')).rejects.toThrow(
      'Missing content file: src/content/shared/es/shared.json',
    );
  });
});
