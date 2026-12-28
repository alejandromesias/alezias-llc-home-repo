import { afterEach, describe, expect, it, vi } from 'vitest';

// csp.config.ts reads the environment and settings.yml when it loads, so each test loads a fresh copy.
const load = async () => (await import('./csp.config')).cspSources;

afterEach(() => {
  vi.unstubAllEnvs();
  vi.doUnmock('node:fs');
  vi.resetModules();
});

const connectSrc = (directives: readonly string[]) =>
  directives.find((d) => d.startsWith('connect-src'));

describe('cspSources', () => {
  it('allows no third-party script or connect origin without analytics', async () => {
    vi.stubEnv('PUBLIC_GA_MEASUREMENT_ID', '');
    vi.stubEnv('PUBLIC_GTM_ID', '');
    const csp = await load();
    expect(csp.scriptSources).toEqual(["'self'"]);
    expect(connectSrc(csp.directives)).toBe("connect-src 'self'");
  });

  it('allows Google Tag Manager and Analytics once a measurement id is set', async () => {
    vi.stubEnv('PUBLIC_GA_MEASUREMENT_ID', 'G-TEST');
    const csp = await load();
    expect(csp.scriptSources).toContain('https://www.googletagmanager.com');
    expect(connectSrc(csp.directives)).toBe(
      "connect-src 'self' https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com",
    );
  });

  it('allows the Umami origin from settings.yml', async () => {
    vi.stubEnv('PUBLIC_GA_MEASUREMENT_ID', '');
    vi.stubEnv('PUBLIC_GTM_ID', '');
    vi.doMock('node:fs', () => ({
      readFileSync: () => 'umamiUrl: "https://stats.example.com/script.js"\n',
    }));
    const csp = await load();
    expect(csp.scriptSources).toContain('https://stats.example.com');
    expect(connectSrc(csp.directives)).toBe(
      "connect-src 'self' https://stats.example.com",
    );
  });

  it('ignores settings.yml when it cannot be read', async () => {
    vi.stubEnv('PUBLIC_GA_MEASUREMENT_ID', '');
    vi.stubEnv('PUBLIC_GTM_ID', '');
    vi.doMock('node:fs', () => ({
      readFileSync: () => {
        throw new Error('missing');
      },
    }));
    expect((await load()).scriptSources).toEqual(["'self'"]);
  });

  it('keeps the fixed directives (no objects, no frames from elsewhere)', async () => {
    const csp = await load();
    expect(csp.directives).toContain("default-src 'self'");
    expect(csp.directives.join(' ')).not.toContain('frame-src');
    expect(csp.directives).toContain("object-src 'none'");
  });
});
