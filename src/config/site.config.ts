/**
 * Site configuration: the source of truth for site-wide settings (name, URL, brand, social links).
 */

import { type I18nConfig, i18nConfig } from './i18n.config';

/** Site configuration interface */
export interface SiteConfig {
  /* Core site metadata */
  url: string;
  name: string;
  description: string;
  author: string;
  email: string;
  authorImage?: string;

  /* Social media and contact links */
  socialLinks: Array<{
    platform: string;
    url: string;
    icon?: string;
    label?: string;
  }>;

  /* Header configuration */
  header: {
    showSocialLinks: boolean;
    twitter?: string;
  };

  /* Search engine verification */
  verification: {
    google: string;
    bing: string;
  };

  /* Open Graph and social image */
  ogImage: string;

  /* Services configuration */
  services: {
    perPage: number;
    tagCloudLimit: number;
  };

  /* Article features */
  articleFeatures: {
    toc: {
      enabled: boolean;
      layout: 'sidebar' | 'inline' | 'none';
      sidebarPosition: 'left' | 'right';
      minHeadings: number;
      maxDepth: number;
    };
    comments: { enabled: boolean };
  };

  /* Branding configuration */
  branding: {
    colors: {
      primary: string;
      secondary: string;
      accent: string;
      background: string;
      foreground: string;
      border: string;
      ring: string;
    };
    logo: { light: string; dark: string };
    favicon: string;
  };

  /* i18n configuration (re-exported from i18n.config.ts) */
  i18n: I18nConfig;
}

export const siteConfig: SiteConfig = {
  /* Core configuration — single source of truth for canonical/OG/sitemap/llms.txt. */
  url: 'https://alezias.com',
  name: 'Alezias',
  description:
    'Alezias LLC, a Wyoming company operating in Ecuador, builds online stores, develops AnangkeCMS and runs the Whiskerfolk shirt brand.',
  author: 'Alezias LLC',
  email: 'contact@alezias.com',
  authorImage: '/images/author.jpg',

  /* Social links */
  socialLinks: [
    {
      platform: 'github',
      url: 'https://github.com/alejandromesias/alezias-llc-home-repo',
      label: 'GitHub',
    },
    { platform: 'email', url: 'mailto:contact@alezias.com', label: 'Email' },
  ],

  /* Header settings */
  header: {
    showSocialLinks: true,
  },

  /* Search engine verification */
  verification: {
    google: '',
    bing: '',
  },

  /* Social image */
  ogImage: '/images/og-default.jpg',

  /* Services configuration */
  services: {
    perPage: 12,
    tagCloudLimit: 20,
  },

  /* Article features */
  articleFeatures: {
    toc: {
      enabled: true,
      layout: 'sidebar',
      sidebarPosition: 'right',
      minHeadings: 2,
      maxDepth: 3,
    },
    comments: { enabled: false },
  },

  /* Branding */
  branding: {
    colors: {
      primary: '#193d68',
      secondary: '#0f2747',
      accent: '#086f4e',
      background: '#ffffff',
      foreground: '#193d68',
      border: '#d3dae1',
      ring: '#193d68',
    },
    logo: {
      light: '/logos/logo-light.svg',
      dark: '/logos/logo-dark.svg',
    },
    favicon: '/favicon.svg',
  },

  /* i18n configuration — edit src/config/i18n.config.ts */
  i18n: i18nConfig,
};
