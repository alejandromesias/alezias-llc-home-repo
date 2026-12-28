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
  email: string;

  /* Search engine verification */
  verification: {
    google: string;
    bing: string;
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
  email: 'contact@alezias.com',

  /* Search engine verification */
  verification: {
    google: '',
    bing: '',
  },

  /* i18n configuration — edit src/config/i18n.config.ts */
  i18n: i18nConfig,
};
