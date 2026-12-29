/** The home page, section by section, in the order the page shows them. */
import type { SchemaContext } from 'astro:content';
import { z } from 'astro/zod';
import { brand, list, optionalText, pageMeta, picture, text } from './fields';

function action(title: string, description: string) {
  return z
    .strictObject({
      label: text('Button text', 'The words on the button.'),
      href: text(
        'Button link',
        'Where the button leads: a section of this page such as #contact, or a full address.',
      ),
    })
    .meta({ title, description });
}

const hero = z
  .strictObject({
    before: text('Heading, first part', 'The words before the colored ones.'),
    room: text('Heading, colored part', 'The words shown in color.'),
    after: text('Heading, last part', 'The words after the colored ones.'),
    lead: text(
      'Introduction',
      'Follows the company name, so start it as the rest of that sentence.',
    ),
    brandsAction: action('Main button', 'The filled button.'),
    contactAction: action('Second button', 'The outlined button.'),
  })
  .meta({
    title: 'Top of the page',
    description: 'The first thing visitors see.',
  });

const brands = (image: SchemaContext['image']) =>
  z
    .strictObject({
      title: text('Heading', 'The heading above the brand cards.'),
      cards: list(
        z
          .strictObject({
            brand: brand(),
            kind: text(
              'Kind of business',
              'Two or three words shown beside the status of the brand.',
            ),
            title: text('Heading', 'The headline of the card.'),
            text: text('Text', 'What the brand does, in one or two sentences.'),
            moreLabel: text(
              'Page button text',
              'The words on the button that opens the page of the brand.',
            ),
            visitLabel: text(
              'Outside button text',
              'The words on the button that leaves this site for the brand.',
            ),
            picture: picture(image, 'Picture', 'The drawing on the card.'),
          })
          .meta({ title: 'Brand card', description: 'One brand.' }),
        'Brand cards',
        'The cards in the order they show.',
      ),
    })
    .meta({ title: 'Brands', description: 'The cards of the brands.' });

const strip = list(
  z
    .strictObject({
      brand: brand(),
      text: text('Words', 'The brand and what it is, in a few words.'),
    })
    .meta({ title: 'Strip entry', description: 'One name in the strip.' }),
  'Moving strip',
  'The strip that keeps scrolling under the brand cards.',
);

const services = (image: SchemaContext['image']) =>
  z
    .strictObject({
      title: text('Heading', 'The heading of the section.'),
      intro: text('Introduction', 'The text under the heading.'),
      cards: list(
        z
          .strictObject({
            title: text('Heading', 'The name of the service.'),
            text: text('Text', 'What the service is, in one sentence.'),
            points: list(
              text('Point', 'One thing the service includes.'),
              'Points',
              'The short list under the text.',
            ),
            picture: picture(image, 'Picture', 'The drawing on the card.'),
          })
          .meta({ title: 'Service', description: 'One service.' }),
        'Services',
        'The cards in the order they show.',
      ),
    })
    .meta({ title: 'What we do', description: 'The services of the company.' });

const fact = z
  .strictObject({
    label: text('Name', 'What the fact is, such as Phone.'),
    value: text('Text', 'The fact in your own words.').optional(),
    companyFact: z
      .enum(['founder', 'email', 'phone', 'address'])
      .meta({
        title: 'Company detail',
        description:
          'A detail the site already holds, the same in every language. Use it instead of the text.',
      })
      .optional(),
  })
  .refine(
    (entry) =>
      (entry.value === undefined) !== (entry.companyFact === undefined),
    'A fact needs either its own text or a company detail, not both.',
  )
  .meta({ title: 'Fact', description: 'One line of the company details.' });

const about = z
  .strictObject({
    title: text('Heading', 'The heading of the section.'),
    intro: text(
      'First paragraph',
      'The larger paragraph. The link to the profile of the founder follows it.',
    ),
    profileLabel: text(
      'Profile link text',
      'The words of the link to the profile of the founder.',
    ),
    demo: z
      .strictObject({
        before: text(
          'Words before the store name',
          'The start of the sentence, before the store name.',
        ),
        name: text(
          'Store name',
          'The name of the demo store. It links to the demo store.',
        ),
        after: text(
          'Words after the store name',
          'The rest of the sentence, after the store name.',
        ),
      })
      .meta({
        title: 'Demo paragraph',
        description:
          'A short paragraph after the first one, with a link to the demo store.',
      }),
    paragraphs: z.array(text('Paragraph', 'One paragraph.')).meta({
      title: 'More paragraphs',
      description:
        'The paragraphs after the demo paragraph. There may be none.',
    }),
    facts: list(
      fact,
      'Company details',
      'The list of facts beside the text, in the order they show.',
    ),
    reasons: list(
      z
        .strictObject({
          title: text('Heading', 'The reason in a few words.'),
          text: text('Text', 'The reason explained.'),
        })
        .meta({ title: 'Reason', description: 'One reason to trust you.' }),
      'Reasons',
      'The short blocks at the end of the section.',
    ),
  })
  .meta({ title: 'About', description: 'Who the visitor will work with.' });

const posts = z
  .strictObject({
    title: text('Heading', 'The heading above the newest blog posts.'),
  })
  .meta({
    title: 'Blog posts',
    description: 'The newest posts, shown once there is one.',
  });

const contact = z
  .strictObject({
    before: text('Heading, first part', 'The words before the colored ones.'),
    room: text('Heading, colored part', 'The words shown in color.'),
    after: optionalText(
      'Heading, last part',
      'The words after the colored ones. It can be empty.',
    ),
    text: text('Invitation', 'What to send and how, above the email button.'),
    pictureAlt: text(
      'Picture description',
      'Read aloud to people who cannot see the drawing of the roofs.',
    ),
    company: z
      .strictObject({
        label: text('Link text', 'The question that works as the link.'),
        subject: text(
          'Email subject',
          'Filled in as the subject when the link opens an email.',
        ),
      })
      .meta({
        title: 'Company questions',
        description: 'A second way to write, for companies and partners.',
      }),
    orders: z
      .strictObject({
        question: text('Question', 'The question before the link.'),
        linkLabel: text(
          'Link text',
          'The words of the link to the shipping and help page of the shirt store.',
        ),
      })
      .meta({
        title: 'Order questions',
        description: 'Where buyers of shirts find help.',
      }),
  })
  .meta({ title: 'Contact', description: 'The end of the page.' });

export const homeSchema = ({ image }: SchemaContext) =>
  z.strictObject({
    meta: pageMeta(),
    hero,
    brands: brands(image),
    strip,
    services: services(image),
    about,
    posts,
    contact,
  });
