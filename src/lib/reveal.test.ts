import { readFileSync } from 'node:fs';
// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { BLOCKS, initReveal, LINE, LINGER_MS, STAGGER_MS } from './reveal';

type Callback = (entries: IntersectionObserverEntry[]) => void;

/** The observers the module makes, by their root margin: the line, and the bottom edge of the screen. */
let observers: { margin: string; callback: Callback; seen: Set<Element> }[] =
  [];
let reduced = false;

const get = (id: string) => document.getElementById(id) as HTMLElement;
const state = (id: string) => get(id).dataset.revealState;

/** Tells the elements that an observer watches that they are in its area, or out of it. */
function report(
  which: 'line' | 'edge',
  ids: string[],
  isIntersecting = true,
): void {
  const observer = observers.find(
    ({ margin }) => margin.includes(`-${LINE}%`) === (which === 'line'),
  );
  observer?.callback(
    ids
      .map(get)
      .filter((target) => observer.seen.has(target))
      .map(
        (target) =>
          ({ target, isIntersecting }) as unknown as IntersectionObserverEntry,
      ),
  );
}

function place(id: string, top: number): void {
  Object.defineProperty(get(id), 'offsetTop', {
    value: top,
    configurable: true,
  });
  get(id).getBoundingClientRect = () => new DOMRect(0, top, 100, 100);
}

function endAnimation(id: string, animationName: string): void {
  get(id).dispatchEvent(
    Object.assign(new Event('animationend', { bubbles: true }), {
      animationName,
    }),
  );
}

beforeEach(() => {
  observers = [];
  reduced = false;
  vi.useFakeTimers();
  vi.stubGlobal('innerHeight', 800);
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: reduced && query === '(prefers-reduced-motion: reduce)',
  }));
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      seen = new Set<Element>();
      constructor(callback: Callback, { rootMargin }: { rootMargin: string }) {
        observers.push({ margin: rootMargin, callback, seen: this.seen });
      }
      observe(el: Element): void {
        this.seen.add(el);
      }
      unobserve(el: Element): void {
        this.seen.delete(el);
      }
    },
  );
  document.body.innerHTML = `<div id="seen" class="head__in"></div>
    <section class="alz-section" id="part"><div class="alz-wrap">
      <h2 id="a"></h2><ul id="b"></ul>
    </div></section>`;
  place('seen', 100);
  place('a', 900);
  place('b', 900);
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  window.location.hash = '';
});

describe('initReveal', () => {
  it('holds only the blocks below the screen', () => {
    initReveal();
    expect(state('seen')).toBeUndefined();
    expect([state('a'), state('b')]).toEqual(['waiting', 'waiting']);
  });

  it('brings blocks in one after the other once they cross the line', () => {
    initReveal();
    report('line', ['a', 'b']);
    expect([state('a'), state('b')]).toEqual(['showing', 'showing']);
    expect(get('b').style.getPropertyValue('--reveal-delay')).toBe(
      `${STAGGER_MS}ms`,
    );
  });

  it('brings in a block that lingers at the bottom edge', () => {
    initReveal();
    report('edge', ['a']);
    vi.advanceTimersByTime(LINGER_MS - 1);
    expect(state('a')).toBe('waiting');
    vi.advanceTimersByTime(1);
    expect(state('a')).toBe('showing');
  });

  it('leaves a block that left the edge before it lingered', () => {
    initReveal();
    report('edge', ['a']);
    report('edge', ['a'], false);
    vi.advanceTimersByTime(LINGER_MS);
    expect(state('a')).toBe('waiting');
  });

  it('shows a block a jump has passed without moving it', () => {
    initReveal();
    place('a', -500);
    report('line', ['a']);
    expect(state('a')).toBe('done');
  });

  it('is done with a block when its own animation ends', () => {
    initReveal();
    report('line', ['a']);
    endAnimation('a', 'another');
    expect(state('a')).toBe('showing');
    endAnimation('a', 'alz-arrive');
    expect(state('a')).toBe('done');
  });

  it('holds nothing inside what the address names', () => {
    window.location.hash = '#part';
    initReveal();
    expect(state('a')).toBeUndefined();
  });

  it('holds nothing when the reader asked for less movement', () => {
    reduced = true;
    initReveal();
    expect(state('a')).toBeUndefined();
  });
});

describe('the stylesheet', () => {
  it('lists every block the script holds back', () => {
    const css = readFileSync('src/styles/house.css', 'utf8');
    for (const selector of BLOCKS.split(', ')) expect(css).toContain(selector);
  });
});
