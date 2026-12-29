/**
 * The language a visitor chooses, and the redirect that sends a Spanish browser from the English home page to the
 * Spanish one. The redirect runs before the page is drawn, so Astro prints its source into the page as a script
 * (LanguageRedirect.astro). Keep `redirectToSpanish` self-contained: no import, and no name from outside its body.
 */

/** Where the language the visitor picked in the switcher is kept in localStorage. */
export const LANGUAGE_STORAGE_KEY = 'alezias-language';

/**
 * Sends a visitor on the English home page to the Spanish one when the browser prefers Spanish. A choice kept in
 * storage wins over the browser: "es" redirects even on an English browser, and "en" never does. A visit from
 * another page of this site never redirects, because the visitor has just chosen that page.
 */
export function redirectToSpanish(win: Window, key: string): void {
  if (win.location.pathname !== '/') return;
  try {
    const from = new URL(win.document.referrer);
    if (from.origin === win.location.origin) return;
  } catch {
    // No referrer (a typed address or a bookmark), or one that is not a URL: the visit is not from this site.
  }
  let choice: string | null = null;
  try {
    choice = win.localStorage.getItem(key);
  } catch {
    // Storage that throws counts as no choice.
  }
  const browserIsSpanish = (win.navigator.languages[0] ?? '').startsWith('es');
  if (choice === 'es' || (choice !== 'en' && browserIsSpanish)) {
    win.location.replace(`/es${win.location.search}${win.location.hash}`);
  }
}

/**
 * Keeps the language of each switcher link the visitor clicks, so the redirect respects it on the next visit. If
 * storage is blocked, the browser language decides then.
 */
export function rememberLanguageOnSwitch(
  switcher: Element,
  win: Window = window,
): void {
  switcher
    .querySelectorAll<HTMLAnchorElement>('a[hreflang]')
    .forEach((link) => {
      link.addEventListener('click', () => {
        try {
          win.localStorage.setItem(LANGUAGE_STORAGE_KEY, link.hreflang);
        } catch {
          // Storage blocked: nothing to keep, so the browser language decides next time.
        }
      });
    });
}
