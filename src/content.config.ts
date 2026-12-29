import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { brandIds } from './config/brands.config';
import { i18nConfig } from './config/i18n.config';
import { type PageCollection, pageSchemas } from './content/schemas';

// Locale codes come from src/config/i18n.config.ts.
const localeSchema = z.enum(i18nConfig.locales);

// No collection sets `generateId`: with it the content editor can only show the files, not save, create or delete
// them. Without it a `slug` written in a file would replace its id, language folder included, so no file has one.

// The content editor writes a date back as text in quotes, so dates are read from text too. The floor refuses a
// blank one, which would otherwise be read as 1970.
const date = z.coerce.date().min(new Date('2000-01-01'));

const blog = defineCollection({
  loader: glob({
    pattern: '**/*.{md,mdx}',
    base: './src/content/blog',
  }),
  // A post and its translation have the same file name: a-post.mdx and es/a-post.mdx.
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      description: z.string(),
      locale: localeSchema,
      publishDate: date,
      updatedAt: date.optional(),
      draft: z.boolean().default(false),
      author: z.string(),
      /** Gives the post its colors. */
      brand: z.enum(brandIds),
      /** Minutes it takes to read. */
      minutes: z.number().int().positive(),
      /** The drawing on its card. */
      cover: image(),
      /** A real screen shown at the top of the post, and when the post is shared. */
      screenshot: z
        .object({ src: image(), alt: z.string(), address: z.string() })
        .optional(),
    }),
});

const pages = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/pages' }),
  schema: z.object({
    locale: localeSchema,
    title: z.string(),
    description: z.string(),
    isLegal: z.boolean().default(false),
    /** The day a legal page starts to apply. Without it the page says that it is a draft. */
    effectiveDate: date.optional(),
    order: z.number().default(0),
    translationKey: z.string().optional(),
  }),
});

// A page file and its translation have the same name: home.json and es/home.json.
const pageFiles = (collection: PageCollection) =>
  glob({ pattern: '**/*.json', base: `./src/content/${collection}` });

const home = defineCollection({
  loader: pageFiles('home'),
  schema: pageSchemas.home,
});

const shared = defineCollection({
  loader: pageFiles('shared'),
  schema: pageSchemas.shared,
});

const whiskerfolk = defineCollection({
  loader: pageFiles('whiskerfolk'),
  schema: pageSchemas.whiskerfolk,
});

const anangkecms = defineCollection({
  loader: pageFiles('anangkecms'),
  schema: pageSchemas.anangkecms,
});

const zirqi = defineCollection({
  loader: pageFiles('zirqi'),
  schema: pageSchemas.zirqi,
});

const blogPage = defineCollection({
  loader: pageFiles('blogPage'),
  schema: pageSchemas.blogPage,
});

const notFound = defineCollection({
  loader: pageFiles('notFound'),
  schema: pageSchemas.notFound,
});

const settings = defineCollection({
  loader: glob({ pattern: 'settings.yml', base: './src/content' }),
  schema: z.object({
    analyticsProvider: z.enum(['none', 'gtm', 'umami']).default('none'),
    gtmId: z.string().optional(),
    umamiUrl: z.string().optional(),
    umamiId: z.string().optional(),
  }),
});

export const collections = {
  blog,
  blogPage,
  home,
  notFound,
  pages,
  settings,
  shared,
  whiskerfolk,
  anangkecms,
  zirqi,
};
