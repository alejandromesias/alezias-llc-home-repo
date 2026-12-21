import type { APIRoute } from 'astro';
import { siteConfig } from '../config/site.config';

export const prerender = true;

interface LlmLink {
  label: string;
  path: string;
  description: string;
}

const corePages: LlmLink[] = [
  {
    label: 'Home',
    path: '/',
    description: 'What Alezias does.',
  },
  {
    label: 'About',
    path: '/about',
    description: 'About Alezias LLC.',
  },
  {
    label: 'Services',
    path: '/services',
    description: 'The Alezias products and lines.',
  },
  {
    label: 'Pricing',
    path: '/pricing',
    description: 'Plans and pricing tiers.',
  },
  { label: 'Contact', path: '/contact', description: 'Contact details.' },
  { label: 'Blog', path: '/blog', description: 'Articles and updates.' },
  {
    label: 'Documentation',
    path: '/docs',
    description: 'Guides and reference.',
  },
];

export const GET: APIRoute = () => {
  const base = siteConfig.url.replace(/\/$/, '');
  const toUrl = (path: string) =>
    path.startsWith('http') ? path : `${base}${path}`;
  const section = (links: LlmLink[]) =>
    links
      .map((l) => `- [${l.label}](${toUrl(l.path)}): ${l.description}`)
      .join('\n');

  const body = `# ${siteConfig.name}

> ${siteConfig.description}

## Core Pages

${section(corePages)}
`;

  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
