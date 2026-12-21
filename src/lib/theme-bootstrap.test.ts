// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { inlineScript } from './csp';
import { themeBootstrap } from './theme-bootstrap';

// Runs the exact inline script the layout ships, as the browser would before first paint.
const run = () => new Function(themeBootstrap.code)();

const prefersDark = (matches: boolean) =>
  vi.spyOn(window, 'matchMedia').mockReturnValue({
    matches,
  } as MediaQueryList);

afterEach(() => {
  document.documentElement.classList.remove('dark');
  localStorage.clear();
  vi.restoreAllMocks();
});

describe('themeBootstrap', () => {
  it('carries the CSP hash of its own code', () => {
    expect(themeBootstrap.hash).toBe(inlineScript(themeBootstrap.code).hash);
  });

  it('applies dark when the site key says dark', () => {
    prefersDark(false);
    localStorage.setItem('theme', 'dark');
    run();
    expect(document.documentElement.classList.contains('dark')).toBe(true);
  });

  it('honours the Starlight key when the site key is unset', () => {
    prefersDark(false);
    localStorage.setItem('starlight-theme', 'dark');
    run();
    expect(document.documentElement.classList.contains('dark')).toBe(true);
  });

  it('keeps light when light was chosen, even if the OS prefers dark', () => {
    prefersDark(true);
    localStorage.setItem('theme', 'light');
    run();
    expect(document.documentElement.classList.contains('dark')).toBe(false);
  });

  it('follows the OS preference when nothing is stored or the choice is auto', () => {
    prefersDark(true);
    run();
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    document.documentElement.classList.remove('dark');
    localStorage.setItem('theme', 'auto');
    run();
    expect(document.documentElement.classList.contains('dark')).toBe(true);
  });

  it('keeps the default theme when storage is blocked', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    expect(run).not.toThrow();
    expect(document.documentElement.classList.contains('dark')).toBe(false);
  });
});
