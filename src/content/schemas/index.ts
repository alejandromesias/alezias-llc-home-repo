/** The form of every collection of page files, by the name of the collection. */
import { homeSchema } from './home';
import { sharedSchema } from './shared';
import { whiskerfolkSchema } from './whiskerfolk';

export const pageSchemas = {
  home: homeSchema,
  shared: sharedSchema,
  whiskerfolk: whiskerfolkSchema,
};

export type PageCollection = keyof typeof pageSchemas;
