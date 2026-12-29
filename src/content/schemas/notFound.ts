/** The page of an address that does not exist. */
import { z } from 'astro/zod';
import { pageMeta, text } from './fields';

export const notFoundSchema = () =>
  z.strictObject({
    meta: pageMeta(),
    label: text(
      'Label',
      'The short label shown after the number 404, above the heading.',
    ),
    heading: z
      .strictObject({
        before: text(
          'Start of the heading',
          'The first words of the heading, before the boxed word.',
        ),
        room: text(
          'Boxed word',
          'The last word of the heading. It is shown in a colored box.',
        ),
      })
      .meta({
        title: 'Heading',
        description: 'The main heading. Its last word is boxed.',
      }),
    lead: text('Introduction', 'The paragraph under the heading.'),
    homeLabel: text(
      'Home button',
      'The words on the button that leads to the home page.',
    ),
    write: text(
      'Email button',
      'The words on the button that opens an email to us.',
    ),
    rooms: text(
      'Brand links heading',
      'The heading above the links to the brands, at the bottom of the page.',
    ),
  });
