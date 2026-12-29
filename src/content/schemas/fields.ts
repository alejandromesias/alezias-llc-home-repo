/**
 * The fields that page files are made of. Each one carries the words an editor shows for it in its form, so write
 * them for a shop owner.
 */
import type { SchemaContext } from 'astro:content';
import { z } from 'astro/zod';
import { brandIds } from '../../config/brands.config';

export function text(title: string, description: string) {
  return z.string().min(1).meta({ title, description });
}

/**
 * A text that a page can do without. The default is what tells the content editor that it may be left empty: without
 * one it asks for a value before it saves.
 */
export function optionalText(title: string, description: string) {
  return z.string().default('').meta({ title, description });
}

/** A list with at least one entry: an emptied list would publish a heading over nothing. */
export function list<T extends z.ZodType>(
  item: T,
  title: string,
  description: string,
) {
  return z.array(item).min(1).meta({ title, description });
}

/** The title and the search summary of a page. */
export function pageMeta() {
  return z
    .strictObject({
      title: text(
        'Page title',
        'Shown in the browser tab and as the headline in search results.',
      ),
      description: text(
        'Page summary',
        'One or two sentences shown under the title in search results and shared links.',
      ),
    })
    .meta({
      title: 'Search and sharing',
      description: 'How the page appears outside the site.',
    });
}

/** A short block with a heading and a text, such as a card or a step. */
export function block(title: string, description: string) {
  return z
    .strictObject({
      title: text('Heading', 'The heading of the block.'),
      text: text('Text', 'What the block says, in a sentence or two.'),
    })
    .meta({ title, description });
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
    .strictObject({
      src: image().meta({
        title: 'Picture file',
        description: 'The picture to show.',
      }),
      alt: optionalText(
        'Picture description',
        'Read aloud to people who cannot see the picture. Leave it empty if the picture is only decoration.',
      ),
    })
    .meta({ title, description });
}
