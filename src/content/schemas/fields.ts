/**
 * The fields that page files are made of. Each one carries the words an editor shows for it in its form, so write
 * them for a shop owner.
 */
import type { SchemaContext } from 'astro:content';
import { z } from 'astro/zod';
import { brandIds } from '../../config/brands.config';

export function text(title: string, description: string) {
  return z.string().meta({ title, description });
}

/** One of the three brands. Its name, page, status and outside address stay with the site. */
export function brand() {
  return z
    .enum(brandIds)
    .exclude(['alezias'])
    .meta({ title: 'Brand', description: 'Which brand this is about.' });
}

export function picture(
  image: SchemaContext['image'],
  title: string,
  description: string,
) {
  return z
    .object({
      src: image().meta({
        title: 'Picture file',
        description: 'The picture to show.',
      }),
      alt: text(
        'Picture description',
        'Read aloud to people who cannot see the picture. Leave it empty if the picture is only decoration.',
      ),
    })
    .meta({ title, description });
}
