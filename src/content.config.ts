import { defineCollection } from 'astro:content';
import { docsLoader, i18nLoader } from '@astrojs/starlight/loaders';
import { docsSchema, i18nSchema } from '@astrojs/starlight/schema';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { brandIds } from './config/brands.config';
import { docTypes } from './config/docs.config';
import { i18nConfig } from './config/i18n.config';

// Locale codes come from src/config/i18n.config.ts.
const localeSchema = z.enum(i18nConfig.locales);

const blog = defineCollection({
  loader: glob({
    pattern: '**/*.{md,mdx}',
    base: './src/content/blog',
    generateId: ({ entry }) => entry.replace(/\.[^/.]+$/, ''),
  }),
  // A post and its translation have the same file name: a-post.mdx and es/a-post.mdx.
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      description: z.string(),
      locale: localeSchema,
      publishDate: z.date(),
      updatedAt: z.date().optional(),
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

const docs = defineCollection({
  loader: docsLoader(),
  schema: docsSchema({
    extend: z.object({
      /** One-sentence summary shown under the title and on article cards. */
      intro: z.string().optional(),
      type: z.enum(docTypes).optional(),
    }),
  }),
});

// Starlight UI string overrides (src/content/i18n/<lang>.json).
const i18n = defineCollection({
  loader: i18nLoader(),
  schema: i18nSchema(),
});

const pageSectionSchema = z.object({
  type: z.enum(['hero', 'cta', 'features', 'faq', 'trust']),
  title: z.string().optional(),
  content: z.string().optional(),
  ctaText: z.string().optional(),
  ctaHref: z.string().optional(),
  items: z
    .array(
      z.object({
        title: z.string().optional(),
        description: z.string().optional(),
        icon: z.string().optional(),
      }),
    )
    .optional(),
});

const pages = defineCollection({
  loader: glob({
    pattern: '**/*.md',
    base: './src/content/pages',
    generateId: ({ entry }) => entry.replace(/\.[^/.]+$/, ''),
  }),
  schema: z.object({
    locale: localeSchema,
    slug: z.string(),
    title: z.string(),
    description: z.string(),
    sections: z.array(pageSectionSchema).default([]),
    isLegal: z.boolean().default(false),
    /** The day a legal page starts to apply. Without it the page says that it is a draft. */
    effectiveDate: z.date().optional(),
    order: z.number().default(0),
    translationKey: z.string().optional(),
  }),
});

const services = defineCollection({
  loader: glob({
    pattern: '**/*.{md,mdx}',
    base: './src/content/services',
    generateId: ({ entry }) => entry.replace(/\.[^/.]+$/, ''),
  }),
  schema: z.object({
    locale: localeSchema,
    slug: z.string(),
    title: z.string(),
    description: z.string(),
    image: z.string().optional(),
    featured: z.boolean().default(false),
    tags: z.array(z.string()).default([]),
    features: z.array(z.string()).default([]),
    priceRange: z.string().optional(),
    order: z.number().default(0),
    translationKey: z.string().optional(),
  }),
});

const authors = defineCollection({
  loader: glob({
    pattern: '**/*.json',
    base: './src/content/authors',
    generateId: ({ entry }) => entry.replace(/\.json$/, ''),
  }),
  schema: z.object({
    name: z.string(),
    bio: z.string(),
    avatar: z.string().optional(),
    social: z
      .object({
        twitter: z.string().optional(),
        github: z.string().optional(),
        linkedin: z.string().optional(),
        email: z.string().optional(),
      })
      .optional(),
  }),
});

const faqs = defineCollection({
  loader: glob({
    pattern: '**/*.json',
    base: './src/content/faqs',
    generateId: ({ entry }) => entry.replace(/\.json$/, ''),
  }),
  schema: z.object({
    question: z.string(),
    answer: z.string(),
    category: z.string().optional(),
    order: z.number().default(0),
    locale: localeSchema,
  }),
});

const stack = defineCollection({
  loader: glob({
    pattern: '**/*.{md,mdx}',
    base: './src/content/stack',
    generateId: ({ entry }) => entry.replace(/\.[^/.]+$/, ''),
  }),
  schema: z.object({
    name: z.string(),
    description: z.string(),
    version: z.string(),
    url: z.url(),
    icon: z.string(),
    colorOklch: z.string(),
    order: z.number().default(0),
  }),
});

const settings = defineCollection({
  loader: glob({
    pattern: 'settings.yml',
    base: './src/content',
    generateId: ({ entry }) => entry.replace(/\.[^/.]+$/, ''),
  }),
  schema: z.object({
    name: z.string(),
    description: z.string().optional(),
    url: z.string().optional(),
    defaultLocale: localeSchema.default('en'),
    analyticsProvider: z.enum(['none', 'gtm', 'umami']).default('none'),
    gtmId: z.string().optional(),
    umamiUrl: z.string().optional(),
    umamiId: z.string().optional(),
    mapLatitude: z.string().optional(),
    mapLongitude: z.string().optional(),
    orgName: z.string().optional(),
    orgEmail: z.string().optional(),
  }),
});

export const collections = {
  blog,
  docs,
  i18n,
  pages,
  services,
  settings,
  authors,
  faqs,
  stack,
};
