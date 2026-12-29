/** Every page file exists in every language, in the same shape, and its form has words for every field. */
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import type { SchemaContext } from 'astro:content';
import { z } from 'astro/zod';
import { describe, expect, it } from 'vitest';
import { defaultLocale, i18nConfig } from '../config/i18n.config';
import { homeSchema } from './schemas/home';
import { sharedSchema } from './schemas/shared';

const schemas = { home: homeSchema, shared: sharedSchema };
// Outside a build a picture is only the path written in the file.
const context = { image: () => z.string() } as unknown as SchemaContext;
const translated = i18nConfig.locales.filter((l) => l !== defaultLocale);

const root = fileURLToPath(new URL('.', import.meta.url));
const files = readdirSync(root, { recursive: true, encoding: 'utf8' })
  .map((file) => file.replaceAll('\\', '/'))
  .filter((file) => file.endsWith('.json'));
const read = (file: string): unknown =>
  JSON.parse(readFileSync(`${root}${file}`, 'utf8'));

/** The keys, list lengths and kinds of value of a file, without the values. */
function shape(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(shape);
  if (typeof value !== 'object' || value === null) return typeof value;
  return Object.fromEntries(
    Object.entries(value).map(([key, inner]) => [key, shape(inner)]),
  );
}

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
    const expected = Object.keys(schemas).flatMap((name) => [
      `${name}/${name}.json`,
      ...translated.map((locale) => `${name}/${locale}/${name}.json`),
    ]);

    expect(files.toSorted()).toEqual(expected.toSorted());
  });

  describe.each(Object.entries(schemas))('%s', (name, schema) => {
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

  it('tells a missing key and a shorter list apart', () => {
    const whole = { list: ['a', 'b'], text: 'c' };

    expect(shape({ list: ['a'], text: 'c' })).not.toEqual(shape(whole));
    expect(shape({ list: ['a', 'b'] })).not.toEqual(shape(whole));
    expect(shape({ list: ['x', 'y'], text: 'z' })).toEqual(shape(whole));
  });
});
