/** The blog list, and the parts of a post that are the same on every post. */
import { z } from 'astro/zod';
import { pageMeta, text } from './fields';

export const blogPageSchema = () =>
  z.strictObject({
    meta: pageMeta(),
    heading: text('Heading', 'The big heading at the top of the blog list.'),
    intro: text(
      'Introduction',
      'The paragraph under the heading of the blog list.',
    ),
    post: z
      .strictObject({
        bio: text(
          'Author bio',
          'The short bio under the name of the author, at the end of every post.',
        ),
        zirqi: z
          .strictObject({
            title: text(
              'Sentence',
              'The sentence in the band at the end of a post about Zirqi.',
            ),
            button: text(
              'Button text',
              'The words on the button in that band. It leads to the Zirqi page.',
            ),
          })
          .meta({
            title: 'Zirqi band',
            description: 'The band at the end of a post about Zirqi.',
          }),
        more: text(
          'Heading',
          'The heading above the other posts at the end of a post.',
        ),
      })
      .meta({
        title: 'Post',
        description: 'The parts that are the same on every post.',
      }),
  });
