/** Every page file exists in every language, in the same shape, and its form has words for every field. */

import type { SchemaContext } from 'astro:content';
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { z } from 'astro/zod';
import { describe, expect, it } from 'vitest';
import { defaultLocale, i18nConfig } from '../config/i18n.config';
import { pageSchemas } from './schemas';
import { list, optionalText, text } from './schemas/fields';

// Outside a build a picture is only the path written in the file.
const context = { image: () => z.string() } as unknown as SchemaContext;
const translated = i18nConfig.locales.filter((l) => l !== defaultLocale);

const root = fileURLToPath(new URL('.', import.meta.url));
const files = readdirSync(root, { recursive: true, encoding: 'utf8' })
  .map((file) => file.replaceAll('\\', '/'))
  .filter((file) => file.endsWith('.json'));
const read = (file: string): unknown =>
  JSON.parse(readFileSync(`${root}${file}`, 'utf8'));

/** Values that decide what a page shows or where it leads, so no language may differ in them. */
function fixed(key: string, value: string): string | undefined {
  // A collection's address in the store decides where its link leads.
  if (key === 'brand' || key === 'companyFact' || key === 'slug') return value;
  // The same picture, written from a folder one level deeper.
  if (key === 'src') return value.slice(value.lastIndexOf('/') + 1);
  // A section of the page. A full address may lead elsewhere in another language.
  return key === 'href' && value.startsWith('#') ? value : undefined;
}

/** The keys, list lengths and kinds of value of a file, without the words. */
function shape(value: unknown, key = ''): unknown {
  // The example chat stays in Spanish on every page.
  if (key === 'chat') return value;
  if (Array.isArray(value)) return value.map((inner) => shape(inner));
  if (typeof value === 'string') return fixed(key, value) ?? 'string';
  if (typeof value !== 'object' || value === null) return typeof value;
  return Object.fromEntries(
    Object.entries(value).map(([name, inner]) => [name, shape(inner, name)]),
  );
}

// The settings of the content editor. It only warns about a name that matches nothing, so this does.
const editor = JSON.parse(
  readFileSync(`${root}../../anangke.json`, 'utf8'),
) as { pages: Record<string, string> };

interface FieldSchema {
  title?: string;
  description?: string;
  properties?: Record<string, FieldSchema>;
  items?: FieldSchema;
}

/** The fields, nested ones too, that lack a title or a description. */
function unnamed(field: FieldSchema, path: string): string[] {
  const inner = Object.entries(field.properties ?? {});
  if (field.items) inner.push(['[]', field.items]);
  return inner.flatMap(([name, child]) => [
    ...(child.title && child.description ? [] : [`${path}.${name}`]),
    ...unnamed(child, `${path}.${name}`),
  ]);
}

describe('page content', () => {
  it('has the files of every collection with a form', () => {
    const expected = Object.keys(pageSchemas).flatMap((name) => [
      `${name}/${name}.json`,
      ...translated.map((locale) => `${name}/${locale}/${name}.json`),
    ]);

    expect(files.toSorted()).toEqual(expected.toSorted());
  });

  describe.each(Object.entries(pageSchemas))('%s', (name, schema) => {
    const file = `${name}/${name}.json`;

    it.each(translated)('has the same shape in %s', (locale) => {
      const other = `${name}/${locale}/${name}.json`;

      expect(shape(read(other))).toEqual(shape(read(file)));
    });

    it.each(['', ...translated.map((locale) => `${locale}/`)])(
      'passes its schema (%s)',
      (folder) => {
        const data = read(`${name}/${folder}${name}.json`);

        expect(schema(context).safeParse(data).error).toBeUndefined();
      },
    );

    it('names and explains every field', () => {
      const json = z.toJSONSchema(schema(context)) as FieldSchema;

      expect(unnamed(json, name)).toEqual([]);
    });
  });

  it('gives the editor the address of every page file', () => {
    // An id is the collection, then the path of the file in it, in small letters.
    const ids = readdirSync(root, { recursive: true, encoding: 'utf8' })
      .map((file) => file.replaceAll('\\', '/'))
      .filter((file) => /^[^/]+\/.*\.(json|md)$/.test(file))
      .map((file) => {
        const [collection = '', ...path] = file.split('.')[0]?.split('/') ?? [];
        return `${collection}/${path.join('/').toLowerCase()}`;
      });
    // The shared texts have no page of their own. Posts come and go in the editor, so none of them must be listed.
    const listed = (id: string) => !/^(shared|blog)\//.test(id);

    expect(Object.values(editor.pages).filter(listed).toSorted()).toEqual(
      ids.filter(listed).toSorted(),
    );
  });

  it('tells a changed brand, detail, picture or section apart, but not other words', () => {
    const whole = {
      brand: 'zirqi',
      companyFact: 'email',
      src: '../../a.svg',
      href: '#contact',
      chat: { reply: 'Sí' },
    };

    for (const [key, changed] of Object.entries({
      brand: 'whiskerfolk',
      companyFact: 'phone',
      src: '../../../b.svg',
      href: '#contacto',
      chat: { reply: 'Yes' },
    })) {
      expect(shape({ ...whole, [key]: changed }), key).not.toEqual(
        shape(whole),
      );
    }
    expect(shape({ ...whole, src: '../../../a.svg' })).toEqual(shape(whole));
  });

  it.each(Object.entries(pageSchemas))(
    'refuses an unknown key (%s)',
    (name, schema) => {
      const data = read(`${name}/${name}.json`) as Record<string, object>;
      const [section = ''] = Object.keys(data);
      const extra = { ...data, [section]: { ...data[section], typo: 'x' } };

      expect(schema(context).safeParse(extra).success).toBe(false);
    },
  );

  it('refuses an empty text or list, except a text a page can do without', () => {
    const word = text('Word', 'A word.');

    expect(word.safeParse('').success).toBe(false);
    expect(list(word, 'Words', 'The words.').safeParse([]).success).toBe(false);
    expect(optionalText('Word', 'A word.').safeParse('').success).toBe(true);
  });

  it('tells a missing key and a shorter list apart', () => {
    const whole = { list: ['a', 'b'], text: 'c' };

    expect(shape({ list: ['a'], text: 'c' })).not.toEqual(shape(whole));
    expect(shape({ list: ['a', 'b'] })).not.toEqual(shape(whole));
    expect(shape({ list: ['x', 'y'], text: 'z' })).toEqual(shape(whole));
  });
});
