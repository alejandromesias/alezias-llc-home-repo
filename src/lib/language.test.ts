// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  LANGUAGE_STORAGE_KEY,
  redirectToSpanish,
  rememberLanguageOnSwitch,
} from './language';

interface Visit {
  path?: string;
  search?: string;
  hash?: string;
  referrer?: string;
  languages?: readonly string[];
  stored?: string | null;
  /** Working storage, storage whose reads throw, or storage that cannot be reached at all. */
  storage?: 'works' | 'read fails' | 'access fails';
}

/** A window on http://site.test that records the redirect instead of making it. */
function visit(options: Visit = {}) {
  const {
    path = '/',
    search = '',
    hash = '',
    referrer = '',
    languages = ['en-US'],
    stored = null,
    storage = 'works',
  } = options;
  const replace = vi.fn<(url: string) => void>();
  const getItem = vi.fn(() => {
    if (storage === 'read fails') {
      throw new DOMException('Blocked', 'SecurityError');
    }
    return stored;
  });
  const win = {
    location: {
      pathname: path,
      search,
      hash,
      origin: 'http://site.test',
      replace,
    },
    document: { referrer },
    navigator: { languages },
    get localStorage() {
      if (storage === 'access fails') {
        throw new DOMException('Blocked', 'SecurityError');
      }
      return { getItem };
    },
  };
  return { win: win as unknown as Window, replace, getItem };
}

describe('redirectToSpanish', () => {
  it('sends a Spanish browser on the English home page to /es', () => {
    const { win, replace } = visit({ languages: ['es-EC', 'en-US'] });
    redirectToSpanish(win, LANGUAGE_STORAGE_KEY);
    expect(replace).toHaveBeenCalledExactlyOnceWith('/es');
  });

  it('keeps the query and the hash', () => {
    const { win, replace } = visit({
      languages: ['es'],
      search: '?ref=card',
      hash: '#brands',
    });
    redirectToSpanish(win, LANGUAGE_STORAGE_KEY);
    expect(replace).toHaveBeenCalledExactlyOnceWith('/es?ref=card#brands');
  });

  it.each([
    { languages: ['es'] },
    { languages: ['es-ES'] },
    { languages: ['es-EC', 'en-US'] },
  ])(
    'redirects when the first browser language is Spanish ($languages)',
    ({ languages }) => {
      const { win, replace } = visit({ languages });
      redirectToSpanish(win, LANGUAGE_STORAGE_KEY);
      expect(replace).toHaveBeenCalledExactlyOnceWith('/es');
    },
  );

  it.each([
    { languages: ['en-US', 'es'] },
    { languages: ['fr-FR', 'es'] },
    { languages: ['en-US'] },
    { languages: [] },
  ])(
    'does not redirect when Spanish is not the first browser language ($languages)',
    ({ languages }) => {
      const { win, replace } = visit({ languages });
      redirectToSpanish(win, LANGUAGE_STORAGE_KEY);
      expect(replace).not.toHaveBeenCalled();
    },
  );

  it('redirects on an English browser when the stored choice is "es"', () => {
    const { win, replace } = visit({
      languages: ['en-US'],
      stored: 'es',
    });
    redirectToSpanish(win, LANGUAGE_STORAGE_KEY);
    expect(replace).toHaveBeenCalledExactlyOnceWith('/es');
  });

  it('never redirects when the stored choice is "en", even on a Spanish browser', () => {
    const { win, replace } = visit({
      languages: ['es-EC'],
      stored: 'en',
    });
    redirectToSpanish(win, LANGUAGE_STORAGE_KEY);
    expect(replace).not.toHaveBeenCalled();
  });

  it('leaves an unknown stored value to a Spanish browser', () => {
    const { win, replace } = visit({ languages: ['es-EC'], stored: 'fr' });
    redirectToSpanish(win, LANGUAGE_STORAGE_KEY);
    expect(replace).toHaveBeenCalledExactlyOnceWith('/es');
  });

  it('leaves an unknown stored value to an English browser', () => {
    const { win, replace } = visit({ languages: ['en-US'], stored: 'fr' });
    redirectToSpanish(win, LANGUAGE_STORAGE_KEY);
    expect(replace).not.toHaveBeenCalled();
  });

  it('reads the storage under the key it is given', () => {
    const { win, getItem } = visit({ languages: ['es'] });
    redirectToSpanish(win, 'custom-key');
    expect(getItem).toHaveBeenCalledWith('custom-key');
  });

  it.each(['/es', '/zirqi', '/blog', '/404.html'])(
    'never redirects a page other than the English home page (%s)',
    (path) => {
      const { win, replace } = visit({ path, languages: ['es-EC'] });
      redirectToSpanish(win, LANGUAGE_STORAGE_KEY);
      expect(replace).not.toHaveBeenCalled();
    },
  );

  it('never redirects a visit from another page of this site', () => {
    const { win, replace } = visit({
      languages: ['es-EC'],
      referrer: 'http://site.test/zirqi',
    });
    redirectToSpanish(win, LANGUAGE_STORAGE_KEY);
    expect(replace).not.toHaveBeenCalled();
  });

  it('keeps a same-site visit even when the stored choice is "es"', () => {
    const { win, replace } = visit({
      languages: ['en-US'],
      stored: 'es',
      referrer: 'http://site.test/es',
    });
    redirectToSpanish(win, LANGUAGE_STORAGE_KEY);
    expect(replace).not.toHaveBeenCalled();
  });

  it('treats another port on the same host as another site', () => {
    const { win, replace } = visit({
      languages: ['es-EC'],
      referrer: 'http://site.test:8080/zirqi',
    });
    redirectToSpanish(win, LANGUAGE_STORAGE_KEY);
    expect(replace).toHaveBeenCalledExactlyOnceWith('/es');
  });

  it.each([['https://search.example/results'], [''], ['not a url']])(
    'redirects a visit from outside the site, or with no referrer (%j)',
    (referrer) => {
      const { win, replace } = visit({ languages: ['es-EC'], referrer });
      redirectToSpanish(win, LANGUAGE_STORAGE_KEY);
      expect(replace).toHaveBeenCalledExactlyOnceWith('/es');
    },
  );

  it('treats storage that cannot be read as no choice', () => {
    const spanish = visit({ languages: ['es-EC'], storage: 'read fails' });
    redirectToSpanish(spanish.win, LANGUAGE_STORAGE_KEY);
    expect(spanish.replace).toHaveBeenCalledExactlyOnceWith('/es');

    const english = visit({ languages: ['en-US'], storage: 'read fails' });
    redirectToSpanish(english.win, LANGUAGE_STORAGE_KEY);
    expect(english.replace).not.toHaveBeenCalled();
  });

  it('treats storage that cannot be reached as no choice', () => {
    const spanish = visit({ languages: ['es-EC'], storage: 'access fails' });
    redirectToSpanish(spanish.win, LANGUAGE_STORAGE_KEY);
    expect(spanish.replace).toHaveBeenCalledExactlyOnceWith('/es');

    const english = visit({ languages: ['en-US'], storage: 'access fails' });
    redirectToSpanish(english.win, LANGUAGE_STORAGE_KEY);
    expect(english.replace).not.toHaveBeenCalled();
  });

  // Mutation testing adds calls to outer helpers to the source, so there is nothing to print on its own then.
  const instrumented = redirectToSpanish.toString().includes('stryMutAct');

  it.skipIf(instrumented)(
    'works when its source is printed into a page on its own',
    () => {
      const printed = new Function(
        `return (${redirectToSpanish.toString()})`,
      )() as typeof redirectToSpanish;
      const { win, replace } = visit({ languages: ['es-EC'], search: '?a=1' });
      printed(win, LANGUAGE_STORAGE_KEY);
      expect(replace).toHaveBeenCalledExactlyOnceWith('/es?a=1');
    },
  );
});

describe('rememberLanguageOnSwitch', () => {
  let switcher: Element;
  let spanishLink: HTMLAnchorElement;

  beforeEach(() => {
    window.localStorage.clear();
    document.body.innerHTML =
      '<div class="alz-bar__lang" role="group"><span aria-current="true">EN</span><a href="/es" hreflang="es"><b>ES</b></a></div>';
    switcher = document.querySelector('.alz-bar__lang')!;
    spanishLink = document.querySelector('a')!;
  });

  afterEach(() => {
    vi.restoreAllMocks();
    window.localStorage.clear();
  });

  it('stores the language of a switcher link when it is clicked, with the browser window by default', () => {
    rememberLanguageOnSwitch(switcher);
    document
      .querySelector('b')!
      .dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(window.localStorage.getItem(LANGUAGE_STORAGE_KEY)).toBe('es');
  });

  it('stores nothing when the click is not on a language link', () => {
    rememberLanguageOnSwitch(switcher);
    document
      .querySelector('span')!
      .dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(window.localStorage.getItem(LANGUAGE_STORAGE_KEY)).toBeNull();
  });

  it('keeps the page working when storage is blocked', () => {
    const setItem = vi
      .spyOn(window.localStorage, 'setItem')
      .mockImplementation(() => {
        throw new DOMException('Blocked', 'SecurityError');
      });
    const onError = vi.fn();
    window.addEventListener('error', onError);
    rememberLanguageOnSwitch(switcher, window);
    spanishLink.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    window.removeEventListener('error', onError);
    expect(setItem).toHaveBeenCalledExactlyOnceWith(LANGUAGE_STORAGE_KEY, 'es');
    expect(onError).not.toHaveBeenCalled();
  });
});
