import {
  access,
  mkdir,
  mkdtemp,
  readFile,
  rm,
  writeFile,
} from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import localizedNotFound, { moveNotFoundPages } from './localized-not-found';

let root: string;

beforeEach(async () => {
  root = await mkdtemp(join(tmpdir(), 'not-found-'));
});

afterEach(async () => {
  await rm(root, { recursive: true });
});

describe('moveNotFoundPages', () => {
  it('leaves the page of a language at 404.html, without its folder', async () => {
    await mkdir(join(root, 'es', '404'), { recursive: true });
    await writeFile(join(root, 'es', '404', 'index.html'), 'No encontrada');
    await moveNotFoundPages(root, ['es']);
    expect(await readFile(join(root, 'es', '404.html'), 'utf8')).toBe(
      'No encontrada',
    );
    await expect(access(join(root, 'es', '404'))).rejects.toThrow();
  });

  it('fails the build when a language has no 404 page', async () => {
    await expect(moveNotFoundPages(root, ['es'])).rejects.toThrow();
  });
});

describe('localizedNotFound', () => {
  async function build(buildOutput: 'static' | 'server'): Promise<void> {
    await mkdir(join(root, 'es', '404'), { recursive: true });
    await writeFile(join(root, 'es', '404', 'index.html'), 'No encontrada');
    await writeFile(join(root, '404.html'), 'Not found');
    const { hooks } = localizedNotFound({ locales: ['es'] });
    await hooks['astro:config:done']?.({ buildOutput } as never);
    await hooks['astro:build:done']?.({
      dir: pathToFileURL(`${root}/`),
    } as never);
  }

  it('moves the pages of a static build', async () => {
    await build('static');

    await expect(access(join(root, 'es', '404.html'))).resolves.toBeUndefined();
    await expect(access(join(root, '404'))).rejects.toThrow();
  });

  it('gives every page its address in a build with a server', async () => {
    await build('server');

    await expect(
      access(join(root, 'es', '404', 'index.html')),
    ).resolves.toBeUndefined();
    expect(await readFile(join(root, '404', 'index.html'), 'utf8')).toBe(
      'Not found',
    );
  });
});
