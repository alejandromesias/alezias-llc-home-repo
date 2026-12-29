/** Text and pictures that more than one page shows. */
import type { SchemaContext } from 'astro:content';
import { z } from 'astro/zod';
import { brand, picture, text } from './fields';

export const sharedSchema = ({ image }: SchemaContext) =>
  z.object({
    rooms: z
      .object({
        title: text('Heading', 'The heading above the links to other brands.'),
        links: z
          .array(
            z
              .object({
                brand: brand(),
                text: text('Line', 'What the brand offers, in a few words.'),
                picture: picture(
                  image,
                  'Picture',
                  'The drawing beside the name of the brand.',
                ),
              })
              .meta({
                title: 'Brand link',
                description: 'One link to the page of a brand.',
              }),
          )
          .meta({
            title: 'Brand links',
            description:
              'The links in the order they show. A page leaves out the link to itself.',
          }),
      })
      .meta({
        title: 'Links to the brands',
        description: 'Shown near the end of the brand pages.',
      }),
  });
