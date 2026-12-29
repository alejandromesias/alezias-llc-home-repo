/** The form of every collection of page files, by the name of the collection. */
import { anangkecmsSchema } from './anangkecms';
import { blogPageSchema } from './blogPage';
import { homeSchema } from './home';
import { notFoundSchema } from './notFound';
import { sharedSchema } from './shared';
import { whiskerfolkSchema } from './whiskerfolk';
import { zirqiSchema } from './zirqi';

export const pageSchemas = {
  home: homeSchema,
  notFound: notFoundSchema,
  shared: sharedSchema,
  whiskerfolk: whiskerfolkSchema,
  anangkecms: anangkecmsSchema,
  blogPage: blogPageSchema,
  zirqi: zirqiSchema,
};

export type PageCollection = keyof typeof pageSchemas;
