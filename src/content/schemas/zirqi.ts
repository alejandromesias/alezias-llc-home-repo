/** The Zirqi page, section by section, in the order the page shows them. */
import type { SchemaContext } from 'astro:content';
import { z } from 'astro/zod';
import { block, list, pageMeta, picture, text } from './fields';

const hero = (image: SchemaContext['image']) =>
  z
    .strictObject({
      title: text('Heading', 'The main heading of the page.'),
      lead: text('Introduction', 'The paragraph under the heading.'),
      demoLabel: text(
        'Button text',
        'The words on the button that opens the demo store.',
      ),
      picture: picture(
        image,
        'Store picture',
        'A screenshot of the demo store, shown in the browser frame beside the heading. It is also the picture of a shared link.',
      ),
      caption: text(
        'Caption',
        'The sentence under the picture. It says the demo store is made up.',
      ),
    })
    .meta({
      title: 'Top of the page',
      description: 'The first thing visitors see.',
    });

const order = (image: SchemaContext['image']) =>
  z
    .strictObject({
      title: text('Heading', 'The heading of the section.'),
      steps: list(
        z
          .strictObject({
            title: text('Heading', 'The heading of the step.'),
            text: text(
              'Text',
              'What happens in this step, in a sentence or two.',
            ),
            picture: picture(
              image,
              'Picture',
              'A screenshot of the demo store for this step.',
            ),
          })
          .meta({
            title: 'Step',
            description: 'A step with a screenshot.',
          }),
        'Steps',
        'The steps with a screenshot, in the order they happen.',
      ),
      send: z
        .strictObject({
          title: text('Heading', 'The heading of the step.'),
          text: text('Text', 'What the step says, in a sentence or two.'),
          chat: z
            .strictObject({
              greeting: text('Greeting', 'How the order message starts.'),
              item: text('Product line', 'What the customer orders.'),
              price: text('Price line', 'The price of the product.'),
              total: text('Total line', 'The total, shown in bold.'),
              reply: text('Answer', 'What the store answers.'),
            })
            .meta({
              title: 'Example chat',
              description:
                'The messages in the drawing of a chat. The demo store is in Spanish, so write them in Spanish in both languages.',
            }),
        })
        .meta({
          title: 'Last step',
          description:
            'The step after the screenshots, when the order is sent.',
        }),
      later: text(
        'Later options',
        'What comes later, when the store needs a payment button or a platform.',
      ),
    })
    .meta({
      title: 'Order',
      description: 'How a customer orders, step by step.',
    });

const found = z
  .strictObject({
    title: text('Heading', 'The heading of the section.'),
    text: text('Introduction', 'The text under the heading.'),
    ways: list(
      block('Way', 'One way that new customers find the store.'),
      'Ways',
      'The ways, in the order they show.',
    ),
    honest: text(
      'Note',
      'A plain note that nobody can guarantee a place on Google or in an assistant.',
    ),
  })
  .meta({
    title: 'Being found',
    description: 'How new customers find the store.',
  });

const row = z
  .strictObject({
    name: text('Name', 'What is compared, such as Speed on a phone.'),
    ours: text('Zirqi', 'What the Zirqi store does.'),
    wix: text('Wix', 'What Wix and similar platforms do.'),
    wordpress: text('WordPress', 'What WordPress does.'),
  })
  .meta({ title: 'Row', description: 'One point of the comparison.' });

const compare = z
  .strictObject({
    title: text('Heading', 'The heading of the section.'),
    text: text('Introduction', 'The text under the heading.'),
    columns: z
      .strictObject({
        ours: text('Zirqi column', 'The heading of the column for Zirqi.'),
        wix: text('Wix column', 'The heading of the column for Wix.'),
        wordpress: text(
          'WordPress column',
          'The heading of the column for WordPress.',
        ),
      })
      .meta({
        title: 'Column headings',
        description: 'The headings of the three columns.',
      }),
    rows: list(
      row,
      'Rows',
      'The points of the comparison, in the order they show.',
    ),
  })
  .meta({
    title: 'Comparison',
    description: 'Zirqi next to Wix and WordPress.',
  });

const included = z
  .strictObject({
    title: text('Heading', 'The heading of the section.'),
    open: z
      .strictObject({
        title: text('Heading', 'The heading of the list.'),
        items: list(
          text('Item', 'One thing that is included.'),
          'Items',
          'The items in the order they show.',
        ),
      })
      .meta({
        title: 'Before the store opens',
        description: 'What is included before the store opens.',
      }),
    monthly: z
      .strictObject({
        title: text('Heading', 'The heading of the list.'),
        items: list(
          text('Item', 'One thing that is included.'),
          'Items',
          'The items in the order they show.',
        ),
      })
      .meta({
        title: 'Every month',
        description: 'What is included every month.',
      }),
    leave: text(
      'Cancelling',
      'How to cancel, and what stays under the customer’s control.',
    ),
  })
  .meta({
    title: 'What is included',
    description: 'What the price covers, in plain words.',
  });

const start = z
  .strictObject({
    title: text('Heading', 'The heading of the band.'),
    text: text('Text', 'The text under the heading.'),
    owner: block('Owner', 'Who stands behind Zirqi, in the first person.'),
  })
  .meta({
    title: 'Start band',
    description: 'The band near the end of the page, with the way to write.',
  });

export const zirqiSchema = ({ image }: SchemaContext) =>
  z.strictObject({
    meta: pageMeta(),
    writeLabel: text(
      'Button text',
      'The words on the button that writes to Zirqi. It appears at the top and at the end of the page.',
    ),
    hero: hero(image),
    order: order(image),
    found,
    compare,
    included,
    start,
  });
