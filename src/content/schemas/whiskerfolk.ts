/** The Whiskerfolk page, section by section, in the order the page shows them. */
import type { SchemaContext } from 'astro:content';
import { z } from 'astro/zod';
import { block, list, pageMeta, picture, text } from './fields';

const hero = (image: SchemaContext['image']) =>
  z
    .strictObject({
      logo: picture(image, 'Logo', 'The logo at the top of the page.'),
      title: text('Heading', 'The main heading of the page.'),
      lead: text('Introduction', 'The paragraph under the heading.'),
      shopLabel: text(
        'Button text',
        'The words on the button that opens the store.',
      ),
      pair: z
        .strictObject({
          left: picture(image, 'Left shirt', 'The shirt on the left.'),
          right: picture(
            image,
            'Right shirt',
            'The shirt on the right. It overlaps the one on the left.',
          ),
        })
        .meta({
          title: 'Pair of shirts',
          description: 'The two shirts beside the heading.',
        }),
    })
    .meta({
      title: 'Top of the page',
      description: 'The first thing visitors see.',
    });

const story = (image: SchemaContext['image']) =>
  z
    .strictObject({
      seller: text(
        'Seller note',
        'Who draws the designs and runs the store, and who is the merchant of record. Shown above the story.',
      ),
      picture: picture(image, 'Picture', 'The drawing beside the story.'),
      title: text('Heading', 'The heading of the story.'),
      paragraphs: list(
        text('Paragraph', 'One paragraph of the story.'),
        'Paragraphs',
        'The paragraphs of the story, in order.',
      ),
      signature: text('Signature', 'The name under the story.'),
    })
    .meta({
      title: 'Story',
      description: 'Who started the brand, in their own words.',
    });

const making = z
  .strictObject({
    title: text('Heading', 'The heading of the section.'),
    steps: list(
      block('Step', 'One step from an idea to a shirt.'),
      'Steps',
      'The steps in the order they happen.',
    ),
  })
  .meta({
    title: 'How it is made',
    description: 'The steps from an idea to a shirt.',
  });

const collections = (image: SchemaContext['image']) =>
  z
    .strictObject({
      title: text('Heading', 'The heading above the shirts.'),
      items: list(
        z
          .strictObject({
            slug: text(
              'Collection address',
              'The end of the store address of this collection, the part after collections/. Small letters, numbers and hyphens only.',
            ).regex(
              /^[a-z0-9]+(-[a-z0-9]+)*$/,
              'Write only the part after collections/, such as cozy-cat-club.',
            ),
            name: text('Name', 'The name of the collection.'),
            text: text('Text', 'One line about the collection.'),
            picture: picture(
              image,
              'Picture',
              'The shirt that shows the collection.',
            ),
          })
          .meta({
            title: 'Collection',
            description: 'One collection of the store.',
          }),
        'Collections',
        'The collections in the order they show. The heading above and the shop details say how many there are: change them when you add or remove one.',
      ),
    })
    .meta({
      title: 'Collections',
      description: 'The shirts, grouped by mood.',
    });

const piece = (
  image: SchemaContext['image'],
  title: string,
  description: string,
) =>
  z
    .strictObject({
      picture: picture(image, 'Picture', 'The picture of this piece.'),
      text: text('Caption', 'What the piece is, in a sentence.'),
    })
    .meta({ title, description });

const identity = (image: SchemaContext['image']) =>
  z
    .strictObject({
      title: text('Heading', 'The heading of the section.'),
      intro: text('Introduction', 'The text under the heading.'),
      logo: piece(image, 'Logo', 'The logo, with its caption.'),
      icon: piece(image, 'Icon', 'The small icon, with its caption.'),
      share: piece(
        image,
        'Share picture',
        'The picture that shows when a link to this page is shared, with its caption.',
      ),
    })
    .meta({
      title: 'Brand identity',
      description: 'The logo, the icon and the share picture.',
    });

const fact = z
  .strictObject({
    label: text('Name', 'What the fact is, such as Range.'),
    value: text('Text', 'The fact in your own words.'),
    linkLabel: text(
      'Link text',
      'The words of a link to the shipping and help page, after the text. Leave the field out when there is no link.',
    ).optional(),
  })
  .meta({ title: 'Fact', description: 'One line of the shop details.' });

const facts = z
  .strictObject({
    title: text('Heading', 'The heading of the section.'),
    paragraphs: list(
      text('Paragraph', 'One paragraph.'),
      'Paragraphs',
      'The paragraphs beside the list.',
    ),
    lines: list(
      fact,
      'Shop details',
      'The lines of the list, in the order they show.',
    ),
  })
  .meta({
    title: 'Shop details',
    description: 'How the shop works, in plain words.',
  });

const shop = z
  .strictObject({
    title: text('Heading', 'The heading of the band.'),
    text: text('Text', 'The text under the heading.'),
    buttonLabel: text(
      'Button text',
      'The words on the button that opens the store.',
    ),
  })
  .meta({
    title: 'Store band',
    description:
      'The band near the end of the page, with the button to the store.',
  });

export const whiskerfolkSchema = ({ image }: SchemaContext) =>
  z.strictObject({
    meta: pageMeta(),
    hero: hero(image),
    story: story(image),
    making,
    collections: collections(image),
    identity: identity(image),
    facts,
    shop,
  });
