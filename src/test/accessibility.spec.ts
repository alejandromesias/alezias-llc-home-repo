import { expect, type Page, test } from '@playwright/test';

/**
 * The accessibility bar, checked on the built pages: text at 4.5:1, icons, fields and focus rings at 3:1, a visible focus
 * ring and readable text on every stop of the keyboard path, 44px controls on a touch screen, no sideways scroll at 320px,
 * no motion with reduced motion, and no link in running text told apart by color alone.
 * Each page is drawn in its own brand theme. The four themes are checked on the pages that show brand colors.
 * Colors are measured after the entrance motion has finished.
 */

const PAGES = [
  '/',
  '/es',
  '/whiskerfolk',
  '/es/whiskerfolk',
  '/zirqi',
  '/es/zirqi',
  '/anangkecms',
  '/es/anangkecms',
  '/blog',
  '/es/blog',
  '/blog/store-that-ends-in-a-message',
  '/es/blog/store-that-ends-in-a-message',
  '/privacy',
  '/es/privacy',
  '/404',
  '/es/404',
];
const BRAND_PAGES = PAGES.slice(0, 8);
const THEMES = ['alezias', 'whiskerfolk', 'zirqi', 'anangkecms'];

type Rgba = [number, number, number, number];

/** What is drawn on the page: its color, and the backgrounds behind it from the root down, as the browser computed them. */
interface Drawn {
  kind: 'text' | 'icon' | 'border';
  label: string;
  color: string;
  layers: string[];
  opacity: number;
  picture: boolean;
  size: number;
  weight: number;
}

/** The focused element, and the ring the browser draws around it. */
interface FocusStop {
  label: string;
  focusVisible: boolean;
  ringStyle: string;
  ringWidth: number;
  ringColor: string;
  ringLayers: string[];
  clipped: boolean;
  text: Drawn | null;
}

function parse(color: string): Rgba {
  const match = color.match(/^rgba?\(([^)]+)\)$/);
  if (!match) throw new Error(`Unexpected color: ${color}`);
  const [r = 0, g = 0, b = 0, a = 1] = (match[1] ?? '')
    .split(/[\s,/]+/)
    .filter(Boolean)
    .map(Number);
  return [r, g, b, a];
}

/** The color of a layer on top of another, as the screen shows it. */
function over(top: Rgba, below: Rgba): Rgba {
  const alpha = top[3] + below[3] * (1 - top[3]);
  if (alpha === 0) return [0, 0, 0, 0];
  const mix = (i: 0 | 1 | 2): number =>
    (top[i] * top[3] + below[i] * below[3] * (1 - top[3])) / alpha;
  return [mix(0), mix(1), mix(2), alpha];
}

function luminance([r, g, b]: Rgba): number {
  const channel = (value: number): number => {
    const v = value / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

function ratio(a: Rgba, b: Rgba): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return ((light ?? 0) + 0.05) / ((dark ?? 0) + 0.05);
}

/** The contrast problems among what was drawn. A picture or a fade is a problem too: its color is not known. */
function problemsOf(drawn: Drawn[]): string[] {
  const white: Rgba = [255, 255, 255, 1];
  const problems: string[] = [];
  for (const item of drawn) {
    if (item.picture) {
      problems.push(`${item.kind} ${item.label}: drawn over a picture`);
      continue;
    }
    if (item.opacity < 0.99) {
      problems.push(
        `${item.kind} ${item.label}: still fading (${item.opacity.toFixed(2)})`,
      );
      continue;
    }
    const background = item.layers
      .map(parse)
      .reduce((below, layer) => over(layer, below), white);
    const shown = over(parse(item.color), background);
    // Large text, at 24px or 18.66px bold, needs 3:1; all other text needs 4.5:1
    const large = item.size >= 24 || (item.size >= 18.66 && item.weight >= 700);
    const need = item.kind === 'text' ? (large ? 3 : 4.5) : 3;
    const found = ratio(shown, background);
    if (found < need) {
      problems.push(
        `${item.kind} ${item.label}: ${found.toFixed(2)}:1, needs ${need}`,
      );
    }
  }
  return problems;
}

/** Waits for the entrance motion to finish, after the page has been scrolled through once. */
async function settle(page: Page): Promise<void> {
  await page.evaluate(async () => {
    const height = document.documentElement.scrollHeight;
    for (let y = 0; y <= height; y += 200) {
      window.scrollTo(0, y);
      await new Promise((done) => setTimeout(done, 150));
    }
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(800);
  await page.evaluate(async () => {
    const finite = document
      .getAnimations()
      .filter(
        (animation) =>
          animation.effect?.getComputedTiming().endTime !== Infinity &&
          animation.playState !== 'finished',
      );
    await Promise.race([
      Promise.all(
        finite.map((animation) => animation.finished.catch(() => undefined)),
      ),
      new Promise((done) => setTimeout(done, 4000)),
    ]);
  });
  await page.waitForTimeout(500);
}

/** Everything the page draws over a color: text, icons and field borders. Runs in the page. */
function drawnOnPage(): Drawn[] {
  const isShown = (element: Element): boolean => {
    const box = element.getBoundingClientRect();
    const style = getComputedStyle(element);
    return (
      box.width >= 4 &&
      box.height >= 4 &&
      style.visibility !== 'hidden' &&
      style.display !== 'none'
    );
  };
  const backdropOf = (
    element: Element,
  ): Pick<Drawn, 'layers' | 'opacity' | 'picture'> => {
    const chain: Element[] = [];
    for (let node: Element | null = element; node; node = node.parentElement)
      chain.unshift(node);
    const layers: string[] = [];
    let opacity = 1;
    let picture = false;
    for (const node of chain) {
      const style = getComputedStyle(node);
      opacity *= Number(style.opacity);
      // A one-pixel gradient is a rule between the languages, not a picture
      if (
        style.backgroundImage !== 'none' &&
        !style.backgroundImage.startsWith('linear-gradient')
      )
        picture = true;
      layers.push(style.backgroundColor);
    }
    return { layers, opacity, picture };
  };
  const labelOf = (element: Element): string => {
    const text = (element.textContent ?? '')
      .trim()
      .replace(/\s+/g, ' ')
      .slice(0, 30);
    const name = element.tagName.toLowerCase();
    return text ? `${name} "${text}"` : name;
  };

  const drawn: Drawn[] = [];
  for (const element of document.querySelectorAll('body *')) {
    if (element.closest('script, style, noscript') || !isShown(element))
      continue;
    const style = getComputedStyle(element);
    const hasText = [...element.childNodes].some(
      (node) =>
        node.nodeType === Node.TEXT_NODE &&
        (node.textContent ?? '').trim() !== '',
    );
    if (hasText) {
      drawn.push({
        kind: 'text',
        label: labelOf(element),
        color: style.color,
        size: parseFloat(style.fontSize),
        weight: Number(style.fontWeight),
        ...backdropOf(element),
      });
    }
    if (
      element instanceof HTMLInputElement ||
      element instanceof HTMLTextAreaElement ||
      element instanceof HTMLSelectElement
    ) {
      if (
        parseFloat(style.borderTopWidth) > 0 &&
        style.borderTopStyle !== 'none' &&
        element.parentElement
      ) {
        drawn.push({
          kind: 'border',
          label: labelOf(element),
          color: style.borderTopColor,
          size: 0,
          weight: 0,
          ...backdropOf(element.parentElement),
        });
      }
    }
    if (element instanceof SVGSVGElement) {
      const box = element.getBoundingClientRect();
      if (box.width > 80 || box.height > 80) continue;
      const colors = new Set<string>();
      for (const shape of element.querySelectorAll(
        'path, circle, rect, line, polyline, polygon, ellipse',
      )) {
        const shapeStyle = getComputedStyle(shape);
        if (shapeStyle.fill !== 'none') colors.add(shapeStyle.fill);
        if (shapeStyle.stroke !== 'none') colors.add(shapeStyle.stroke);
      }
      for (const color of colors) {
        drawn.push({
          kind: 'icon',
          label: labelOf(element),
          color,
          size: 0,
          weight: 0,
          ...backdropOf(element),
        });
      }
    }
  }
  return drawn;
}

/** The element that has focus, and its ring. Null when no element has focus. Runs in the page. */
function focusedStop(): FocusStop | null {
  const element = document.activeElement;
  if (!element || element === document.body) return null;
  // A hidden checkbox draws no ring: its label draws it, through :has(:focus-visible)
  let owner: Element = element;
  for (
    let node: Element | null = element;
    node && node !== document.body;
    node = node.parentElement
  ) {
    const style = getComputedStyle(node);
    if (
      style.outlineStyle !== 'none' &&
      parseFloat(style.outlineWidth) > 0 &&
      (node === element || node.matches(':has(:focus-visible)'))
    ) {
      owner = node;
      break;
    }
  }
  const ringStyle = getComputedStyle(owner);
  const box = owner.getBoundingClientRect();
  // The ring is three pixels wide, three pixels out from the box: an ancestor that hides overflow would cut it
  const ringBox = {
    left: box.left - 6,
    top: box.top - 6,
    right: box.right + 6,
    bottom: box.bottom + 6,
  };
  let clipped = false;
  for (
    let node = owner.parentElement;
    node && node !== document.body;
    node = node.parentElement
  ) {
    const style = getComputedStyle(node);
    if (style.overflowX === 'visible' && style.overflowY === 'visible')
      continue;
    const area = node.getBoundingClientRect();
    if (
      ringBox.left < area.left ||
      ringBox.right > area.right ||
      ringBox.top < area.top ||
      ringBox.bottom > area.bottom
    ) {
      clipped = true;
      break;
    }
  }
  const label = (
    element.textContent ??
    element.getAttribute('aria-label') ??
    element.tagName
  )
    .trim()
    .replace(/\s+/g, ' ')
    .slice(0, 40);
  const hasText = [...element.childNodes].some(
    (node) =>
      node.nodeType === Node.TEXT_NODE &&
      (node.textContent ?? '').trim() !== '',
  );
  const parentChain: Element[] = [];
  for (
    let node: Element | null = owner.parentElement;
    node;
    node = node.parentElement
  )
    parentChain.unshift(node);
  const ringLayers = parentChain.map(
    (node) => getComputedStyle(node).backgroundColor,
  );
  const textStyle = getComputedStyle(element);
  const text: Drawn | null = hasText
    ? {
        kind: 'text',
        label,
        color: textStyle.color,
        size: parseFloat(textStyle.fontSize),
        weight: Number(textStyle.fontWeight),
        layers: parentChain
          .map((node) => getComputedStyle(node).backgroundColor)
          .concat(getComputedStyle(element).backgroundColor),
        opacity: parentChain.reduce(
          (product, node) => product * Number(getComputedStyle(node).opacity),
          Number(textStyle.opacity),
        ),
        picture: [...parentChain, element].some((node) => {
          const image = getComputedStyle(node).backgroundImage;
          return image !== 'none' && !image.startsWith('linear-gradient');
        }),
      }
    : null;
  return {
    label,
    focusVisible: element.matches(':focus-visible'),
    ringStyle: ringStyle.outlineStyle,
    ringWidth: parseFloat(ringStyle.outlineWidth),
    ringColor: ringStyle.outlineColor,
    ringLayers,
    clipped,
    text,
  };
}

/** Controls that are too small to tap on a touch screen. Runs in the page. */
function smallControls(): string[] {
  if (!matchMedia('(pointer: coarse)').matches) return ['not a touch context'];
  // A link inline in a sentence has text of its own next to it, in the same parent
  const isInSentence = (link: HTMLAnchorElement): boolean => {
    const parent = link.parentElement;
    if (!parent || getComputedStyle(link).display !== 'inline') return false;
    return [...parent.childNodes].some(
      (node) =>
        node.nodeType === Node.TEXT_NODE &&
        (node.textContent ?? '').trim() !== '',
    );
  };
  const small: string[] = [];
  for (const element of document.querySelectorAll(
    'a[href], button, input, select, textarea, summary, label',
  )) {
    const box = element.getBoundingClientRect();
    const style = getComputedStyle(element);
    // Visually hidden controls are reached through their label, which is measured
    if (
      box.width < 4 ||
      box.height < 4 ||
      style.display === 'none' ||
      style.visibility === 'hidden'
    )
      continue;
    if (
      element instanceof HTMLInputElement &&
      element.type === 'checkbox' &&
      element.closest('label')
    )
      continue;
    // A link inside a sentence is running text, and is exempt
    if (element instanceof HTMLAnchorElement && isInSentence(element)) continue;
    if (box.width < 44 || box.height < 44) {
      small.push(
        `${element.tagName.toLowerCase()} "${(element.textContent ?? element.getAttribute('aria-label') ?? '').trim().slice(0, 30)}" ${Math.round(box.width)}x${Math.round(box.height)}`,
      );
    }
  }
  return small;
}

/** Links that are part of a sentence but are not underlined, so color is their only sign. Runs in the page. */
function unmarkedLinksInText(): string[] {
  const isInSentence = (link: HTMLAnchorElement): boolean => {
    const parent = link.parentElement;
    if (!parent || getComputedStyle(link).display !== 'inline') return false;
    return [...parent.childNodes].some(
      (node) =>
        node.nodeType === Node.TEXT_NODE &&
        (node.textContent ?? '').trim() !== '',
    );
  };
  const plain: string[] = [];
  for (const link of document.querySelectorAll('a[href]')) {
    if (!(link instanceof HTMLAnchorElement) || !isInSentence(link)) continue;
    if (!getComputedStyle(link).textDecorationLine.includes('underline')) {
      plain.push(`"${(link.textContent ?? '').trim().slice(0, 30)}"`);
    }
  }
  return plain;
}

/** Open a listed page and check that it is there: a path that stops existing would measure the 404 page instead. */
async function open(page: Page, path: string): Promise<void> {
  const response = await page.goto(path);
  expect(response?.status(), path).toBe(200);
}

test('the list of pages matches the sitemap and the two 404 pages', async ({
  request,
}) => {
  const xml = await (await request.get('/sitemap-0.xml')).text();
  const published = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(
    (match) => new URL(match[1] ?? '').pathname,
  );
  expect([...PAGES].sort()).toEqual([...published, '/404', '/es/404'].sort());
});

test.describe('colour contrast', () => {
  for (const path of PAGES) {
    test(`text, icons and fields keep their contrast on ${path}`, async ({
      page,
    }) => {
      await open(page, path);
      await settle(page);
      const drawn = await page.evaluate(drawnOnPage);
      expect(problemsOf(drawn)).toEqual([]);
    });
  }

  for (const path of BRAND_PAGES) {
    test(`the four brand themes keep their contrast on ${path}`, async ({
      page,
    }) => {
      await open(page, path);
      await settle(page);
      const problems: Record<string, string[]> = {};
      for (const theme of THEMES) {
        await page.evaluate((name) => {
          document.body.dataset.theme = name;
        }, theme);
        // The colors of buttons and links change in 160ms
        await page.waitForTimeout(300);
        problems[theme] = problemsOf(await page.evaluate(drawnOnPage));
      }
      expect(problems).toEqual({
        alezias: [],
        whiskerfolk: [],
        zirqi: [],
        anangkecms: [],
      });
    });
  }
});

test.describe('keyboard focus', () => {
  for (const path of PAGES) {
    test(`every stop of the keyboard path shows a focus ring on ${path}`, async ({
      page,
    }) => {
      await open(page, path);
      await settle(page);
      const problems: string[] = [];
      let stops = 0;
      for (let press = 0; press < 90; press++) {
        await page.keyboard.press('Tab');
        const stop = await page.evaluate(focusedStop);
        if (!stop) break;
        stops++;
        if (!stop.focusVisible)
          problems.push(`${stop.label}: not focus-visible`);
        if (stop.ringStyle === 'none' || stop.ringWidth < 2)
          problems.push(
            `${stop.label}: no ring (${stop.ringStyle} ${stop.ringWidth}px)`,
          );
        if (stop.clipped)
          problems.push(`${stop.label}: ring cut off by its container`);
        const ring: Drawn = {
          kind: 'icon',
          label: `ring of ${stop.label}`,
          color: stop.ringColor,
          layers: stop.ringLayers,
          opacity: 1,
          picture: false,
          size: 0,
          weight: 0,
        };
        problems.push(...problemsOf([ring]));
        if (stop.text) problems.push(...problemsOf([stop.text]));
      }
      expect(stops).toBeGreaterThan(1);
      // Reaching the limit would leave the rest of the path unchecked
      expect(stops, 'the keyboard path is longer than the limit').toBeLessThan(
        90,
      );
      expect(problems).toEqual([]);
    });
  }
});

test.describe('touch screen', () => {
  test.use({
    hasTouch: true,
    isMobile: true,
    viewport: { width: 390, height: 844 },
  });

  test('every control is at least 44px across on each page', async ({
    page,
  }) => {
    const small: string[] = [];
    for (const path of PAGES) {
      await open(page, path);
      small.push(
        ...(await page.evaluate(smallControls)).map(
          (item) => `${path}: ${item}`,
        ),
      );
    }
    expect(small).toEqual([]);
  });
});

test.describe('narrow screen', () => {
  test.use({ viewport: { width: 320, height: 640 } });

  test('no page scrolls sideways at 320px', async ({ page }) => {
    const wide: string[] = [];
    for (const path of PAGES) {
      await open(page, path);
      const extra = await page.evaluate(
        () =>
          document.documentElement.scrollWidth -
          document.documentElement.clientWidth,
      );
      if (extra > 0) wide.push(`${path}: ${extra}px`);
    }
    expect(wide).toEqual([]);
  });
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('every animation and transition stops, the moving strip too', async ({
    page,
  }) => {
    const moving: string[] = [];
    for (const path of PAGES) {
      await open(page, path);
      await page.evaluate(() =>
        window.scrollTo(0, document.documentElement.scrollHeight),
      );
      await page.waitForTimeout(300);
      const running = await page.evaluate(() => {
        const strip = document.querySelector('.alz-ticker__track');
        return {
          animations: document
            .getAnimations()
            .filter((animation) => animation.playState === 'running')
            .map((animation) => {
              if (animation instanceof CSSAnimation)
                return animation.animationName;
              if (animation instanceof CSSTransition)
                return animation.transitionProperty;
              return 'script animation';
            }),
          strip: strip ? getComputedStyle(strip).animationName : 'none',
        };
      });
      for (const name of running.animations) moving.push(`${path}: ${name}`);
      if (running.strip !== 'none')
        moving.push(`${path}: strip ${running.strip}`);
    }
    expect(moving).toEqual([]);
  });
});

test.describe('color is not the only sign', () => {
  test('a link inside running text is underlined on every page', async ({
    page,
  }) => {
    const plain: string[] = [];
    for (const path of PAGES) {
      await open(page, path);
      plain.push(
        ...(await page.evaluate(unmarkedLinksInText)).map(
          (item) => `${path}: ${item}`,
        ),
      );
    }
    expect(plain).toEqual([]);
  });
});
