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
    label: 'Whiskerfolk',
    path: '/whiskerfolk',
    description: 'The cat shirt brand that Alezias runs.',
  },
  {
    label: 'AnangkeCMS',
    path: '/anangkecms',
    description: 'The open source content editor that Alezias develops.',
  },
  {
    label: 'Zirqi',
    path: '/zirqi',
    description: 'Online stores that Alezias builds and looks after.',
  },
  { label: 'Blog', path: '/blog', description: 'Articles and updates.' },
  {
    label: 'Privacy Policy',
    path: '/privacy',
    description: 'What alezias.com collects and why.',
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
