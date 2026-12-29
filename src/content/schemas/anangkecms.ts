/** The AnangkeCMS page, section by section, in the order the page shows them. */
import type { SchemaContext } from 'astro:content';
import { z } from 'astro/zod';
import { block, list, pageMeta, picture, text } from './fields';

const hero = (image: SchemaContext['image']) =>
  z
    .strictObject({
      title: text('Heading', 'The main heading of the page.'),
      lead: text('Introduction', 'The paragraph under the heading.'),
      githubLabel: text(
        'Button text',
        'The words on the button that opens the repository.',
      ),
      picture: picture(
        image,
        'Editor picture',
        'A screenshot of the editor, shown beside the heading. It is also the picture of a shared link.',
      ),
    })
    .meta({
      title: 'Top of the page',
      description: 'The first thing visitors see.',
    });

const goals = z
  .strictObject({
    title: text('Heading', 'The heading of the section.'),
    cards: list(
      block('Goal', 'One of the goals of the editor.'),
      'Goals',
      'The goals in the order they show.',
    ),
  })
  .meta({
    title: 'Goals',
    description: 'What the editor is built around.',
  });

const files = z
  .strictObject({
    title: text('Heading', 'The heading of the section.'),
    paragraphs: list(
      text('Paragraph', 'One paragraph.'),
      'Paragraphs',
      'The paragraphs beside the cards, in order.',
    ),
    cards: list(
      block('Card', 'One thing the editor does with your files.'),
      'Cards',
      'The cards beside the paragraphs, in the order they show.',
    ),
  })
  .meta({
    title: 'Files',
    description: 'Why the editor works on files, and where they stay.',
  });

const states = z
  .strictObject({
    title: text('Heading', 'The heading of the section.'),
    draft: block(
      'Unsaved',
      'The state of changes that are only in the browser.',
    ),
    saved: block('Saved', 'The state of changes saved on your machine.'),
    published: block('Published', 'The state of changes that are live.'),
  })
  .meta({
    title: 'States',
    description: 'The three states a change goes through.',
  });

const place = (title: string, description: string) =>
  z
    .strictObject({
      title: text('Heading', 'The heading of this place.'),
      text: text('Text', 'What happens in this place, in a sentence.'),
      parts: list(
        text('Part', 'One part that runs in this place.'),
        'Parts',
        'The parts that run in this place, in order.',
      ),
    })
    .meta({ title, description });

const parts = z
  .strictObject({
    title: text('Heading', 'The heading of the section.'),
    browser: place('Browser', 'The part that runs in your browser.'),
    machine: place('Your machine', 'The part that runs on your computer.'),
    outside: place(
      'Outside',
      'The part that already exists outside the editor.',
    ),
  })
  .meta({
    title: 'Parts',
    description: 'Where each part of the editor runs.',
  });

const details = z
  .strictObject({
    title: text('Heading', 'The heading of the section.'),
    cards: list(
      block('Detail', 'One small feature that saves time.'),
      'Details',
      'The details in the order they show.',
    ),
  })
  .meta({
    title: 'Details',
    description: 'Small features that save time.',
  });

const line = z
  .strictObject({
    label: text('Name', 'What the fact is, such as License.'),
    value: text('Value', 'The fact in your own words.'),
  })
  .meta({ title: 'Fact', description: 'One line of the progress list.' });

const progress = z
  .strictObject({
    title: text('Heading', 'The heading of the section.'),
    text: text('Introduction', 'The text under the heading.'),
    lines: list(
      line,
      'Progress list',
      'The lines of the list, in the order they show.',
    ),
  })
  .meta({
    title: 'Progress',
    description: 'Where the project stands today.',
  });

const tryIt = z
  .strictObject({
    title: text('Heading', 'The heading of the section.'),
    text: text('Text', 'What you need before you try the sample site.'),
  })
  .meta({
    title: 'Try it',
    description: 'How to run the sample site.',
  });

export const anangkecmsSchema = ({ image }: SchemaContext) =>
  z.strictObject({
    meta: pageMeta(),
    hero: hero(image),
    goals,
    files,
    states,
    parts,
    details,
    progress,
    tryIt,
  });
