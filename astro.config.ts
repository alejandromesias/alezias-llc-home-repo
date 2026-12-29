import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig, envField } from 'astro/config';
import { cspSources } from './src/config/csp.config';
import { i18nConfig } from './src/config/i18n.config';
import { siteConfig } from './src/config/site.config';
import localizedNotFound from './src/integrations/localized-not-found';

export default defineConfig({
  site: siteConfig.url,
  // Addresses have no trailing slash. The Worker serves them that way (wrangler.jsonc), and the sitemap follows.
  trailingSlash: 'never',
  i18n: {
    defaultLocale: i18nConfig.defaultLocale,
    locales: [...i18nConfig.locales],
    routing: {
      prefixDefaultLocale: i18nConfig.routing.prefixDefaultLocale,
    },
  },
  prefetch: {
    prefetchAll: true,
    defaultStrategy: 'hover',
  },
  integrations: [
    mdx(),
    sitemap({
      i18n: {
        defaultLocale: i18nConfig.defaultLocale,
        locales: i18nConfig.localeTags,
      },
      // The pages name the English page as x-default, so the sitemap does too.
      serialize(item) {
        const links = item.links ?? [];
        const english = links.find(
          (link) =>
            link.lang === i18nConfig.localeTags[i18nConfig.defaultLocale],
        );
        return english
          ? {
              ...item,
              links: [...links, { lang: 'x-default', url: english.url }],
            }
          : item;
      },
    }),
    localizedNotFound({
      locales: i18nConfig.locales.filter(
        (code) => code !== i18nConfig.defaultLocale,
      ),
    }),
  ],
  env: {
    schema: {
      SITE_URL: envField.string({
        context: 'server',
        access: 'public',
        default: 'http://localhost:4321',
      }),
      GOOGLE_SITE_VERIFICATION: envField.string({
        context: 'server',
        access: 'public',
        optional: true,
      }),
      BING_SITE_VERIFICATION: envField.string({
        context: 'server',
        access: 'public',
        optional: true,
      }),
      PUBLIC_GA_MEASUREMENT_ID: envField.string({
        context: 'client',
        access: 'public',
        optional: true,
      }),
      PUBLIC_GTM_ID: envField.string({
        context: 'client',
        access: 'public',
        optional: true,
      }),
      PUBLIC_CONSENT_ENABLED: envField.boolean({
        context: 'client',
        access: 'public',
        optional: true,
        default: false,
      }),
      PUBLIC_PRIVACY_POLICY_URL: envField.string({
        context: 'client',
        access: 'public',
        optional: true,
      }),
    },
  },
  vite: {
    plugins: [tailwindcss()],
  },
  build: {
    format: 'directory',
  },
  markdown: {
    shikiConfig: {
      theme: 'github-dark',
      wrap: true,
    },
  },
  image: {
    layout: 'constrained',
  },
  security: {
    checkOrigin: true,
    // Hash-based CSP: Astro emits a <meta http-equiv="content-security-policy">
    // per page with SHA-256 hashes of every inline script/style it renders.
    // Header-only directives (frame-ancestors, …) stay in public/_headers.
    csp: {
      algorithm: 'SHA-256',
      directives: cspSources.directives,
      scriptDirective: { resources: cspSources.scriptSources },
      styleDirective: {
        resources: [
          { resource: "'self'", kind: 'element' },
          // Inline style *attributes* only: components and Shiki set
          // CSS variables via style="". <style> elements stay
          // hash-locked. (Astro still prints a generic "Shiki + CSP" warning
          // at build; it's expected with this setup.)
          { resource: "'unsafe-inline'", kind: 'attribute' },
        ],
      },
    },
  },
});
